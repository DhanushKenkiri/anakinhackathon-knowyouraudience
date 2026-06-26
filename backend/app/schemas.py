"""Structured I/O contracts shared across the agent pipeline.

Every specialist agent returns one of these models as JSON, so the orchestrator
and frontend can rely on a stable shape regardless of the LLM's phrasing.
"""
from __future__ import annotations

from typing import Optional

from pydantic import BaseModel, Field


# ---------- input ----------
class AnalyzeRequest(BaseModel):
    url: Optional[str] = None
    description: Optional[str] = None

    def as_prompt(self) -> str:
        if self.url and self.description:
            return f"Startup landing page URL: {self.url}\n\nAdditional description:\n{self.description}"
        if self.url:
            return f"Startup landing page URL: {self.url}"
        return f"Startup description:\n{self.description or ''}"


# ---------- agent 1: product intelligence (scout) ----------
class Persona(BaseModel):
    name: str
    role: str = ""
    description: str = ""


class ProductIntelligence(BaseModel):
    product_summary: str = ""
    value_proposition: str = ""
    customer_personas: list[Persona] = Field(default_factory=list)
    industries: list[str] = Field(default_factory=list)
    keywords: list[str] = Field(default_factory=list)
    pain_points: list[str] = Field(default_factory=list)
    confidence_score: float = 0.0


# ---------- agent 2: community discovery (scout) ----------
class Discussion(BaseModel):
    source: str = ""  # reddit | x | quora | hackernews
    community: str = ""  # subreddit / topic / forum
    post_title: str = ""
    url: str = ""
    snippet: str = ""
    why_relevant: str = ""


class CommunityResults(BaseModel):
    discussions: list[Discussion] = Field(default_factory=list)


# ---------- agent 3: buying intent (critic) ----------
class ScoredDiscussion(BaseModel):
    source: str = ""
    community: str = ""
    post_title: str = ""
    url: str = ""
    intent_score: int = 0          # 0-100
    urgency: int = 0               # 0-100
    freshness: int = 0            # 0-100
    engagement: int = 0           # 0-100
    likelihood_wants_solution: int = 0  # 0-100
    rationale: str = ""


class IntentResults(BaseModel):
    scored: list[ScoredDiscussion] = Field(default_factory=list)


# ---------- agent 4: competitor opportunity (scout) ----------
class CompetitorOpportunity(BaseModel):
    competitor: str = ""
    discussion_title: str = ""
    url: str = ""
    why_opportunity: str = ""


class CompetitorResults(BaseModel):
    opportunities: list[CompetitorOpportunity] = Field(default_factory=list)


# ---------- agent 5: outreach strategy (delivery) ----------
class OutreachSuggestion(BaseModel):
    url: str = ""
    post_title: str = ""
    reddit_reply: str = ""
    x_reply: str = ""
    cold_dm: str = ""
    follow_up: str = ""


class OutreachResults(BaseModel):
    suggestions: list[OutreachSuggestion] = Field(default_factory=list)


# ---------- agent 6: GTM planner (synthesizer/delivery) ----------
class GTMPlan(BaseModel):
    gtm_score: int = 0  # 0-100
    summary: str = ""
    top_communities: list[str] = Field(default_factory=list)
    top_discussions: list[str] = Field(default_factory=list)
    highest_buying_intent: list[str] = Field(default_factory=list)
    fastest_acquisition_path: str = ""
    recommended_actions: list[str] = Field(default_factory=list)
    first_10_actions: list[str] = Field(default_factory=list)


# ---------- final assembled report ----------
class GTMReport(BaseModel):
    request: AnalyzeRequest
    product: ProductIntelligence
    communities: CommunityResults
    intent: IntentResults
    competitors: CompetitorResults
    outreach: OutreachResults
    plan: GTMPlan
