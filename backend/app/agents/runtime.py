"""Shared agent runtime: build specialist agents and run them to structured JSON.

Each specialist is an independent agent with its own system prompt / responsibility,
executed against AWS Bedrock (Amazon Nova) via the Converse API. The orchestrator
coordinates them; this module is the single place the LLM is invoked.
"""
from __future__ import annotations

import asyncio
import json
import random
import re
from dataclasses import dataclass
from typing import Type, TypeVar

import boto3
from botocore.config import Config as BotoConfig
from pydantic import BaseModel

from ..config import settings

T = TypeVar("T", bound=BaseModel)

_JSON_RULES = (
    "\n\nReturn ONLY a single valid JSON object that matches the schema described above. "
    "Do not include markdown, code fences, comments, or any prose before or after the JSON."
)


@dataclass
class Agent:
    """A specialist agent: a name, a system instruction, and the model it runs on."""

    name: str
    instruction: str
    description: str = ""
    model_id: str = ""


def make_agent(
    name: str,
    instruction: str,
    description: str = "",
    tools=None,  # accepted for call-site compatibility; Nova agents fetch context directly
    model_id: str | None = None,
) -> Agent:
    return Agent(
        name=name,
        instruction=instruction + _JSON_RULES,
        description=description or name,
        model_id=model_id or settings.bedrock_model,
    )


# A single shared Bedrock client (thread-safe for invoke calls).
_BEDROCK = None


def _client():
    global _BEDROCK
    if _BEDROCK is None:
        _BEDROCK = boto3.client(
            "bedrock-runtime",
            region_name=settings.aws_region,
            config=BotoConfig(
                retries={"max_attempts": 3, "mode": "standard"},
                read_timeout=120,
                connect_timeout=10,
            ),
        )
    return _BEDROCK


# Serialize the multi-agent burst within the account's per-minute Bedrock quota.
_LLM_GATE = asyncio.Semaphore(max(1, settings.llm_concurrency))

_RETRYABLE = (
    "ThrottlingException",
    "TooManyRequestsException",
    "429",
    "ServiceUnavailableException",
    "ModelTimeoutException",
    "InternalServerException",
)


def _converse_sync(agent: Agent, user_input: str) -> str:
    resp = _client().converse(
        modelId=agent.model_id,
        system=[{"text": agent.instruction}],
        messages=[{"role": "user", "content": [{"text": user_input}]}],
        inferenceConfig={"maxTokens": 4096, "temperature": 0.3, "topP": 0.9},
    )
    parts = resp["output"]["message"]["content"]
    return "".join(p.get("text", "") for p in parts).strip()


async def run_text_async(agent: Agent, user_input: str, max_attempts: int = 6) -> str:
    last_err: Exception | None = None
    for attempt in range(max_attempts):
        try:
            async with _LLM_GATE:
                return await asyncio.to_thread(_converse_sync, agent, user_input)
        except Exception as exc:  # backoff on throttling / transient errors
            if any(tok in str(exc) for tok in _RETRYABLE):
                last_err = exc
                await asyncio.sleep(min(40, 2 * (2 ** attempt)) + random.uniform(0, 1.5))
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


async def run_structured_async(agent: Agent, user_input: str, schema: Type[T]) -> T:
    raw = await run_text_async(agent, user_input)
    try:
        return schema.model_validate(extract_json(raw))
    except Exception:
        # one corrective pass to coerce into clean JSON
        fixer = make_agent(
            f"{agent.name}_json_fixer",
            "You repair malformed output into valid JSON. Output the corrected JSON only.",
            model_id=settings.bedrock_model_fast,
        )
        raw2 = await run_text_async(fixer, raw)
        return schema.model_validate(extract_json(raw2))
