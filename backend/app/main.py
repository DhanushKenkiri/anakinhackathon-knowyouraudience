"""knowyouraudience.ai FastAPI app - streams the multi-agent pipeline to the frontend over SSE.

AI: AWS Bedrock (Amazon Nova). Scraping/search: anakin.io.
"""
from __future__ import annotations

import json

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse

from .config import settings
from .orchestrator import AGENT_META, run_pipeline
from .schemas import AnalyzeRequest

app = FastAPI(title="knowyouraudience.ai", version="0.2.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_list,
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
async def health() -> dict:
    return {
        "status": "ok",
        "engine": "aws-bedrock",
        "model": settings.bedrock_model,
        "region": settings.aws_region,
        "search_provider": settings.search_provider,
        "anakin_configured": bool(settings.anakin_api_key),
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
