"""Shared ADK runtime: build agents and run them to structured JSON.

Uses the exact InMemoryRunner path verified against Vertex AI. Each specialist
is a real, independent google.adk LlmAgent with its own prompt/responsibility.
"""
from __future__ import annotations

import asyncio
import json
import random
import re
from typing import Type, TypeVar

from google.adk.agents import LlmAgent
from google.adk.runners import InMemoryRunner
from google.genai import types
from pydantic import BaseModel

from ..config import configure_vertex_env, settings

configure_vertex_env()

T = TypeVar("T", bound=BaseModel)

_JSON_RULES = (
    "\n\nReturn ONLY a single valid JSON object that matches the schema described above. "
    "Do not include markdown, code fences, comments, or any prose before or after the JSON."
)


def make_agent(name: str, instruction: str, description: str = "", tools=None) -> LlmAgent:
    return LlmAgent(
        name=name,
        model=settings.gemini_model,
        description=description or name,
        instruction=instruction + _JSON_RULES,
        tools=tools or [],
    )


# Serialize Gemini calls so the multi-agent burst stays within Vertex per-minute
# quota. Concurrency is configurable; 1 is safest on a fresh project.
_LLM_GATE = asyncio.Semaphore(max(1, settings.llm_concurrency))

_RETRYABLE = ("RESOURCE_EXHAUSTED", "429", "503", "UNAVAILABLE", "DEADLINE_EXCEEDED")


async def _invoke_once(agent: LlmAgent, user_input: str) -> str:
    runner = InMemoryRunner(agent=agent, app_name=agent.name)
    session = await runner.session_service.create_session(app_name=agent.name, user_id="signalai")
    msg = types.Content(role="user", parts=[types.Part(text=user_input)])
    chunks: list[str] = []
    async for event in runner.run_async(user_id="signalai", session_id=session.id, new_message=msg):
        if event.is_final_response() and event.content and event.content.parts:
            for part in event.content.parts:
                if getattr(part, "text", None):
                    chunks.append(part.text)
    return "".join(chunks).strip()


async def run_text_async(agent: LlmAgent, user_input: str, max_attempts: int = 6) -> str:
    last_err: Exception | None = None
    for attempt in range(max_attempts):
        try:
            async with _LLM_GATE:
                return await _invoke_once(agent, user_input)
        except Exception as exc:  # backoff on quota / transient errors
            if any(tok in str(exc) for tok in _RETRYABLE):
                last_err = exc
                await asyncio.sleep(min(60, 5 * (2 ** attempt)) + random.uniform(0, 1.5))
                continue
            raise
    raise last_err if last_err else RuntimeError("LLM call failed")


def extract_json(text: str) -> dict:
    text = text.strip()
    if text.startswith("```"):
        text = re.sub(r"^```[a-zA-Z]*\n?", "", text)
        text = re.sub(r"\n?```$", "", text).strip()
    start, end = text.find("{"), text.rfind("}")
    if start != -1 and end > start:
        text = text[start : end + 1]
    return json.loads(text)


async def run_structured_async(agent: LlmAgent, user_input: str, schema: Type[T]) -> T:
    raw = await run_text_async(agent, user_input)
    try:
        return schema.model_validate(extract_json(raw))
    except Exception:
        # one corrective pass to coerce into clean JSON
        fixer = make_agent(
            f"{agent.name}_json_fixer",
            "You repair malformed output into valid JSON. Output the corrected JSON only.",
        )
        raw2 = await run_text_async(fixer, raw)
        return schema.model_validate(extract_json(raw2))
