"""Agent 3 — Buying Intent (critic: score and reject weak signals)."""
from __future__ import annotations

from ..schemas import CommunityResults, IntentResults
from .runtime import make_agent, run_structured_async

INSTRUCTION = """You are the Buying Intent Agent — a 'critic' that scores and rejects weak items.
Given a list of discussions, rank EVERY discussion by how likely the author is a near-term buyer.

For each, output integer 0-100 scores:
- intent_score: overall buying intent
- urgency: how urgently they need a solution
- freshness: how recent/active the conversation is
- engagement: how much community attention it has
- likelihood_wants_solution: probability they'd welcome a relevant tool
Plus a one-sentence rationale.

Be discerning — give weak or irrelevant signals low scores. Sort by intent_score descending.
JSON schema:
{"scored": [{"source": str, "community": str, "post_title": str, "url": str,
 "intent_score": int, "urgency": int, "freshness": int, "engagement": int,
 "likelihood_wants_solution": int, "rationale": str}]}"""


async def run(communities: CommunityResults) -> IntentResults:
    agent = make_agent(
        "buying_intent",
        INSTRUCTION,
        "Scores discussions for buying intent and rejects weak signals",
    )
    return await run_structured_async(agent, communities.model_dump_json(), IntentResults)
