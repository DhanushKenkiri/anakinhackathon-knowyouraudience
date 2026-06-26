"""SignalAI FastAPI app — streams the multi-agent pipeline to the frontend over SSE."""
from __future__ import annotations

import json

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse

import httpx

from .config import configure_vertex_env, settings
from .nasiko_client import agent_base, analyze_via_nasiko, extract_text
from .orchestrator import AGENT_META, run_pipeline
from .schemas import AnalyzeRequest

configure_vertex_env()

app = FastAPI(title="SignalAI", version="0.1.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
async def health() -> dict:
    return {
        "status": "ok",
        "model": settings.gemini_model,
        "location": settings.google_cloud_location,
        "nasiko_mode": settings.nasiko_mode,
        "search_provider": settings.search_provider,
    }


@app.get("/api/agents")
async def agents() -> dict:
    return {"agents": AGENT_META}


@app.post("/api/analyze")
async def analyze(req: AnalyzeRequest):
    if not (req.url or req.description):
        raise HTTPException(status_code=400, detail="Provide a landing page url or a description.")

    async def event_stream():
        async for evt in run_pipeline(req):
            yield f"data: {json.dumps(evt)}\n\n"

    return StreamingResponse(
        event_stream(),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "Connection": "keep-alive", "X-Accel-Buffering": "no"},
    )


# ---- Nasiko control-plane integration (gateway mode) ----
@app.get("/api/nasiko/health")
async def nasiko_health() -> dict:
    """Check whether the SignalAI agent is reachable on the Nasiko Kong gateway."""
    url = f"{agent_base()}/.well-known/agent-card.json"
    try:
        async with httpx.AsyncClient(timeout=10) as client:
            resp = await client.get(url)
            return {"reachable": resp.status_code == 200, "status": resp.status_code, "url": url}
    except Exception as exc:  # noqa: BLE001
        return {"reachable": False, "error": str(exc), "url": url}


@app.post("/api/nasiko/analyze")
async def nasiko_analyze(req: AnalyzeRequest) -> dict:
    """Run the analysis via the SignalAI agent deployed on Nasiko (A2A over Kong)."""
    if not (req.url or req.description):
        raise HTTPException(status_code=400, detail="Provide a landing page url or a description.")
    raw = await analyze_via_nasiko(req.as_prompt())
    return {"text": extract_text(raw), "raw": raw}
