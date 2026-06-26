"""Invoke the SignalAI agent running on the Nasiko control plane (A2A over Kong).

This is the "gateway mode" integration: instead of running agents in-process, the
backend can dispatch to agents deployed on Nasiko, reached through the Kong gateway.
"""
from __future__ import annotations

import uuid

import httpx

from .config import settings

AGENT_NAME = "signalai-agent"


def agent_base() -> str:
    return f"{settings.nasiko_kong_url.rstrip('/')}/agents/{AGENT_NAME}"


async def analyze_via_nasiko(text: str, timeout: float = 300.0) -> dict:
    """Send an A2A `message/send` JSON-RPC request through the Nasiko Kong gateway."""
    payload = {
        "jsonrpc": "2.0",
        "id": str(uuid.uuid4()),
        "method": "message/send",
        "params": {
            "message": {
                "role": "user",
                "parts": [{"kind": "text", "text": text}],
                "messageId": str(uuid.uuid4()),
            }
        },
    }
    async with httpx.AsyncClient(timeout=timeout) as client:
        resp = await client.post(f"{agent_base()}/", json=payload)
        resp.raise_for_status()
        return resp.json()


def extract_text(a2a_response: dict) -> str:
    """Pull artifact text out of an A2A task response."""
    result = a2a_response.get("result", {}) if isinstance(a2a_response, dict) else {}
    for artifact in result.get("artifacts", []) or []:
        for part in artifact.get("parts", []) or []:
            if part.get("text"):
                return part["text"]
    for part in result.get("parts", []) or []:
        if part.get("text"):
            return part["text"]
    return ""
