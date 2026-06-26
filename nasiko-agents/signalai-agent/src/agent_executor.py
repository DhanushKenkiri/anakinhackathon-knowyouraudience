"""A2A AgentExecutor for SignalAI — runs Gemini 2.5 Flash on Vertex AI.

Authenticates via Application Default Credentials (the host VM's service account),
so no API keys are needed inside the container.
"""
import json
import logging
import os
import re

from a2a.server.agent_execution import AgentExecutor
from a2a.server.agent_execution.context import RequestContext
from a2a.server.events.event_queue import EventQueue
from a2a.server.tasks import TaskUpdater
from a2a.types import TaskState, TextPart, UnsupportedOperationError
from a2a.utils.errors import ServerError
from google import genai

logger = logging.getLogger(__name__)

SYSTEM = """You are SignalAI, an orchestrated multi-agent go-to-market intelligence system
(scout -> critic -> delivery -> synthesizer). Given a startup landing page URL or description,
reason through the full pipeline and return a single GTM intelligence report as JSON:

{
 "product_summary": str,
 "icp": [str],
 "pain_points": [str],
 "communities": [{"source": str, "community": str, "post_title": str, "why_relevant": str}],
 "high_intent_discussions": [{"post_title": str, "intent_score": int, "rationale": str}],
 "competitor_opportunities": [{"competitor": str, "why_opportunity": str}],
 "outreach_examples": [{"channel": str, "message": str}],
 "gtm_score": int,
 "first_10_actions": [str]
}

Return ONLY the JSON object, no markdown or prose."""


def _extract_json(text: str) -> str:
    text = text.strip()
    if text.startswith("```"):
        text = re.sub(r"^```[a-zA-Z]*\n?", "", text)
        text = re.sub(r"\n?```$", "", text).strip()
    start, end = text.find("{"), text.rfind("}")
    return text[start : end + 1] if start != -1 and end > start else text


class SignalAIAgentExecutor(AgentExecutor):
    def __init__(self, project: str, location: str, model: str = "gemini-2.5-flash"):
        self.client = genai.Client(vertexai=True, project=project, location=location)
        self.model = model

    async def _run(self, text: str, updater: TaskUpdater) -> None:
        await updater.update_status(
            TaskState.working,
            message=updater.new_agent_message([TextPart(text="SignalAI agents analyzing…")]),
        )
        resp = self.client.models.generate_content(
            model=self.model,
            contents=f"{SYSTEM}\n\nSTARTUP:\n{text}",
        )
        raw = resp.text or "{}"
        try:
            pretty = json.dumps(json.loads(_extract_json(raw)), indent=2)
        except Exception:
            pretty = raw
        await updater.add_artifact([TextPart(text=pretty)])
        await updater.complete()

    async def execute(self, context: RequestContext, event_queue: EventQueue):
        updater = TaskUpdater(event_queue, context.task_id, context.context_id)
        if not context.current_task:
            await updater.submit()
        await updater.start_work()
        text = ""
        for part in context.message.parts:
            if isinstance(part.root, TextPart):
                text += part.root.text
        try:
            await self._run(text, updater)
        except Exception as exc:  # surface errors as an artifact
            logger.exception("SignalAI agent failed")
            await updater.add_artifact([TextPart(text=f"Error: {exc}")])
            await updater.complete()

    async def cancel(self, context: RequestContext, event_queue: EventQueue):
        raise ServerError(error=UnsupportedOperationError())
