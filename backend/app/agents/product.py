"""Agent 1 — Product Intelligence (scout: gather raw signal about the product)."""
from __future__ import annotations

import asyncio

import httpx
from bs4 import BeautifulSoup

from .. import anakin_client as anakin
from ..schemas import AnalyzeRequest, ProductIntelligence
from .runtime import make_agent, run_structured_async

INSTRUCTION = """You are the Product Intelligence Agent — a 'scout' that gathers raw signal about a startup.
Given a startup's landing page content and/or description, deeply understand the product.

Determine:
- product_summary: 2-3 sentence plain-English summary of what it does
- value_proposition: the single core value, in one sentence
- customer_personas: 3-5 personas, each {name, role, description}
- industries: verticals/industries the product serves
- keywords: 8-15 phrases real customers use when describing the PROBLEM (never the product's own name)
- pain_points: 5-8 specific pains it solves, phrased as a frustrated customer would say them
- confidence_score: 0.0-1.0, how confident you are given the input

JSON schema:
{"product_summary": str, "value_proposition": str,
 "customer_personas": [{"name": str, "role": str, "description": str}],
 "industries": [str], "keywords": [str], "pain_points": [str], "confidence_score": float}"""


async def _fetch_page_text(url: str) -> str:
    try:
        async with httpx.AsyncClient(
            timeout=12, follow_redirects=True, headers={"User-Agent": "knowyouraudience.ai/1.0"}
        ) as client:
            resp = await client.get(url)
            soup = BeautifulSoup(resp.text, "html.parser")
            for tag in soup(["script", "style", "noscript", "svg"]):
                tag.decompose()
            return " ".join(soup.get_text(" ").split())[:6000]
    except Exception:
        return ""


async def _scrape_page(url: str) -> str:
    """Prefer the anakin Universal Scraper (clean markdown, zero-block); fall back to httpx."""
    if anakin.configured():
        try:
            md = await asyncio.to_thread(anakin.scrape_markdown, url)
            if md:
                return md[:8000]
        except Exception:
            pass
    return await _fetch_page_text(url)


async def run(req: AnalyzeRequest) -> ProductIntelligence:
    agent = make_agent(
        "product_intelligence",
        INSTRUCTION,
        "Understands the product, infers ICP, keywords and pain points",
    )
    parts = [req.as_prompt()]
    if req.url:
        page = await _scrape_page(req.url)
        if page:
            parts.append(f"\n\nLanding page content (truncated):\n{page}")
    return await run_structured_async(agent, "\n".join(parts), ProductIntelligence)
