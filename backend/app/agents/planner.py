"""Agent 6 — GTM Planner (synthesizer: combine everything, never searches)."""
from __future__ import annotations

from ..schemas import (
    CommunityResults,
    CompetitorResults,
    GTMPlan,
    IntentResults,
    OutreachResults,
    ProductIntelligence,
)
from .runtime import make_agent, run_structured_async

INSTRUCTION = """You are the GTM Planner Agent — a 'synthesizer'. You never search.
You combine the outputs of all previous agents into a single prioritized go-to-market plan.

Produce:
- gtm_score: 0-100 overall opportunity quality
- summary: 2-3 sentences on the GTM situation
- top_communities: the best communities to engage, ranked
- top_discussions: the best discussion titles to act on, ranked
- highest_buying_intent: the titles/urls with the strongest buying intent
- fastest_acquisition_path: the single fastest path to first customers
- recommended_actions: prioritized recommended actions
- first_10_actions: the FIRST 10 concrete things the founder should do tomorrow

JSON schema:
{"gtm_score": int, "summary": str, "top_communities": [str], "top_discussions": [str],
 "highest_buying_intent": [str], "fastest_acquisition_path": str,
 "recommended_actions": [str], "first_10_actions": [str]}"""


async def run(
    product: ProductIntelligence,
    communities: CommunityResults,
    intent: IntentResults,
    competitors: CompetitorResults,
    outreach: OutreachResults,
) -> GTMPlan:
    agent = make_agent("gtm_planner", INSTRUCTION, "Synthesizes the prioritized GTM plan")
    payload = (
        f"PRODUCT:\n{product.model_dump_json()}\n\n"
        f"COMMUNITIES:\n{communities.model_dump_json()}\n\n"
        f"BUYING_INTENT:\n{intent.model_dump_json()}\n\n"
        f"COMPETITOR_OPPORTUNITIES:\n{competitors.model_dump_json()}\n\n"
        f"OUTREACH:\n{outreach.model_dump_json()}"
    )
    return await run_structured_async(agent, payload, GTMPlan)
