"""Agent 2 — Community Discovery (scout: collect relevant public discussions)."""
from __future__ import annotations

import asyncio

from ..schemas import CommunityResults, ProductIntelligence
from ..search import get_search_provider
from .runtime import make_agent, run_structured_async

INSTRUCTION = """You are the Community Discovery Agent — a 'scout'.
You receive a product profile and a list of RAW public discussions found across Reddit, X,
Quora and Hacker News. Select the discussions that genuinely involve people experiencing the
product's pain points or looking for this kind of solution.

Do NOT summarize or score yet — simply collect the real opportunities. Keep only relevant ones.

For each selected discussion return: source, community, post_title, url, snippet, why_relevant (1 sentence).
JSON schema:
{"discussions": [{"source": str, "community": str, "post_title": str, "url": str, "snippet": str, "why_relevant": str}]}"""


async def run(product: ProductIntelligence) -> CommunityResults:
    provider = get_search_provider()
    queries = (product.keywords or []) + (product.pain_points or [])
    raw = await asyncio.to_thread(
        provider.search, queries[:10], ["reddit", "x", "quora", "hackernews"], 18
    )
    raw_block = "\n".join(
        f"- [{r.source}] {r.community} | {r.title} | {r.url} | {r.snippet} "
        f"(engagement={r.engagement}, age_days={r.age_days})"
        for r in raw
    )
    agent = make_agent(
        "community_discovery",
        INSTRUCTION,
        "Finds relevant public discussions across communities",
    )
    payload = f"PRODUCT PROFILE:\n{product.model_dump_json()}\n\nRAW DISCUSSIONS:\n{raw_block}"
    return await run_structured_async(agent, payload, CommunityResults)
