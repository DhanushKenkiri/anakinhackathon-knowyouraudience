"""Agent 4 — Competitor Opportunity (scout: find replacement openings)."""
from __future__ import annotations

import asyncio

from ..schemas import CompetitorResults, ProductIntelligence
from ..search import get_search_provider
from .runtime import make_agent, run_structured_async

INSTRUCTION = """You are the Competitor Opportunity Agent — a 'scout'.
You receive a product profile and RAW discussions where people mention switching tools.
Identify competitor-replacement opportunities: posts where someone wants an 'alternative to',
to 'replace', 'migrate from', or something 'better than' a competitor that THIS product could win.

Examples of the signal: "Alternative to Clay", "Better than Apollo", "migrating away from X".

For each opportunity: competitor (the tool they want to leave), discussion_title, url, why_opportunity.
JSON schema:
{"opportunities": [{"competitor": str, "discussion_title": str, "url": str, "why_opportunity": str}]}"""


async def run(product: ProductIntelligence) -> CompetitorResults:
    provider = get_search_provider()
    base = product.keywords[:5] or ["this category"]
    queries = [f"alternative to {k}" for k in base] + [f"better than {k}" for k in base[:3]]
    raw = await asyncio.to_thread(
        provider.search, queries, ["reddit", "x", "quora", "hackernews"], 14
    )
    raw_block = "\n".join(
        f"- [{r.source}] {r.community} | {r.title} | {r.url} | {r.snippet}" for r in raw
    )
    agent = make_agent(
        "competitor_opportunity",
        INSTRUCTION,
        "Finds competitor replacement opportunities",
    )
    payload = f"PRODUCT PROFILE:\n{product.model_dump_json()}\n\nRAW DISCUSSIONS:\n{raw_block}"
    return await run_structured_async(agent, payload, CompetitorResults)
