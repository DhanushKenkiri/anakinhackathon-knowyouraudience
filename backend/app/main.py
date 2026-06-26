"""SignalAI FastAPI app — streams the multi-agent pipeline to the frontend over SSE."""
from __future__ import annotations

import json

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse

from .config import configure_vertex_env, settings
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
