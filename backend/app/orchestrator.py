"""Orchestrator — coordinates the specialist agents. It never answers the user
directly; its only job is to run the pipeline and stream structured events.

Flow (scout -> critic -> delivery -> synthesizer):

    product (scout)
        |
   +----+----+                 community & competitor run in parallel
   |         |
community  competitor  (scouts)
   |
 intent (critic)
   |
 outreach (delivery)
   |
 planner (synthesizer)  <- combines everything
"""
from __future__ import annotations

import asyncio
import time
from typing import AsyncIterator

from .agents import community, competitor, intent, outreach, planner, product
from .schemas import AnalyzeRequest, GTMReport

AGENT_META = [
    {"id": "product", "name": "Product Intelligence", "role": "scout"},
    {"id": "community", "name": "Community Discovery", "role": "scout"},
    {"id": "competitor", "name": "Competitor Opportunity", "role": "scout"},
    {"id": "intent", "name": "Buying Intent", "role": "critic"},
    {"id": "outreach", "name": "Outreach Strategy", "role": "delivery"},
    {"id": "planner", "name": "GTM Planner", "role": "synthesizer"},
]


def _evt(type_: str, **kw) -> dict:
    return {"type": type_, "ts": round(time.time(), 3), **kw}


async def _named(name: str, coro):
    return name, await coro


async def run_pipeline(req: AnalyzeRequest) -> AsyncIterator[dict]:
    yield _evt("pipeline_start", agents=AGENT_META, request=req.model_dump())
    r: dict = {}
    try:
        # Stage 1 — Product Intelligence (scout)
        yield _evt("agent_status", agent="product", status="running")
        r["product"] = await product.run(req)
        yield _evt("agent_status", agent="product", status="complete", data=r["product"].model_dump())

        # Stage 2 — Community Discovery + Competitor Opportunity (scouts, parallel)
        yield _evt("agent_status", agent="community", status="running")
        yield _evt("agent_status", agent="competitor", status="running")
        pending = [
            asyncio.create_task(_named("community", community.run(r["product"]))),
            asyncio.create_task(_named("competitor", competitor.run(r["product"]))),
        ]
        for fut in asyncio.as_completed(pending):
            name, result = await fut
            r[name] = result
            yield _evt("agent_status", agent=name, status="complete", data=result.model_dump())

        # Stage 3 — Buying Intent (critic)
        yield _evt("agent_status", agent="intent", status="running")
        r["intent"] = await intent.run(r["community"])
        yield _evt("agent_status", agent="intent", status="complete", data=r["intent"].model_dump())

        # Stage 4 — Outreach Strategy (delivery)
        yield _evt("agent_status", agent="outreach", status="running")
        r["outreach"] = await outreach.run(r["product"], r["intent"])
        yield _evt("agent_status", agent="outreach", status="complete", data=r["outreach"].model_dump())

        # Stage 5 — GTM Planner (synthesizer)
        yield _evt("agent_status", agent="planner", status="running")
        r["plan"] = await planner.run(
            r["product"], r["community"], r["intent"], r["competitor"], r["outreach"]
        )
        yield _evt("agent_status", agent="planner", status="complete", data=r["plan"].model_dump())

        report = GTMReport(
            request=req,
            product=r["product"],
            communities=r["community"],
            intent=r["intent"],
            competitors=r["competitor"],
            outreach=r["outreach"],
            plan=r["plan"],
        )
        yield _evt("report", data=report.model_dump())
        yield _evt("done")
    except Exception as exc:  # surface failures as a stream event
        yield _evt("error", message=f"{type(exc).__name__}: {exc}")
