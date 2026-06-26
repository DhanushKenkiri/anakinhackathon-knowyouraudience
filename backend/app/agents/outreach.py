"""Agent 5 — Outreach Strategy (delivery: format human-sounding replies)."""
from __future__ import annotations

from ..schemas import IntentResults, OutreachResults, ProductIntelligence
from .runtime import make_agent, run_structured_async

INSTRUCTION = """You are the Outreach Strategy Agent — a 'delivery' specialist.
For each high-intent discussion, write outreach that:
- sounds genuinely HUMAN and never AI-generated
- educates first, adds value, and is honest about being the maker
- avoids spam and aggressive selling
- references the specifics of that post

Produce four variants per discussion: reddit_reply (helpful, conversational),
x_reply (short, punchy), cold_dm (warm, 1:1), follow_up (gentle nudge if no response).
JSON schema:
{"suggestions": [{"url": str, "post_title": str, "reddit_reply": str, "x_reply": str,
 "cold_dm": str, "follow_up": str}]}"""


async def run(product: ProductIntelligence, intent: IntentResults, top_n: int = 6) -> OutreachResults:
    top = intent.scored[:top_n]
    agent = make_agent(
        "outreach_strategy",
        INSTRUCTION,
        "Drafts human-sounding outreach for high-intent discussions",
    )
    payload = (
        f"PRODUCT PROFILE:\n{product.model_dump_json()}\n\n"
        f"HIGH-INTENT DISCUSSIONS:\n{[d.model_dump() for d in top]}"
    )
    return await run_structured_async(agent, payload, OutreachResults)
