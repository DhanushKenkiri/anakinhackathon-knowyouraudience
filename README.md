# SignalAI — Multi-Agent Go-To-Market Intelligence

the app is live and working at
https://signalai-frontend-660527428687.us-central1.run.app/
<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/8f097efc-dc2c-47f5-b164-9d676c16e166" />


SignalAI helps founders find customers who are *already* describing the pain their
product solves. Instead of manually combing Reddit, X, Quora and Hacker News, SignalAI
runs an orchestrated team of specialized AI agents that discover the highest-value
conversations to engage — and tells you exactly what to say.

> This is **not** a chatbot. It is an orchestrated multi-agent intelligence system.

## Architecture (verified stack)

| Layer | Technology | Status |
|-------|-----------|--------|
| Reasoning | **Gemini 2.5 Flash** via **Vertex AI** | ✅ verified |
| Agents | **Google ADK** (Agent Development Kit) | ✅ verified |
| Agent control plane | **Nasiko** (registry · gateway · A2A · observability) | ✅ running |
| Backend | Python · FastAPI | — |
| Frontend | Next.js · TailwindCSS · shadcn/ui · Framer Motion | — |
| Deploy | Docker → **Google Cloud Run** | — |

### Agent pipeline

Built on the **scout → synthesizer → critic → delivery** principle and orchestrated by ADK:

1. **Product Intelligence** (scout) — understands the product, infers ICP, extracts pain points & keywords
2. **Community Discovery** (scout) — finds relevant discussions across Reddit / X / Quora / HN
3. **Buying Intent** (critic) — scores each discussion 0–100 for intent, urgency, freshness
4. **Competitor Opportunity** (scout) — finds "alternative to / replace / better than" openings
5. **Outreach Strategy** (delivery) — drafts human-sounding replies & DMs
6. **GTM Planner** (synthesizer/delivery) — combines everything into a prioritized action plan

Each specialist is an independent ADK agent with its own prompt, responsibility and
structured-JSON output, packaged as a **Nasiko A2A agent** and coordinated by an Orchestrator
that never answers user questions directly.

The search layer sits behind provider interfaces so it can be mocked or swapped without
changing orchestration logic.

## Live deployment

| Service | URL |
|---------|-----|
| **Frontend** (Cloud Run) | https://signalai-frontend-660527428687.us-central1.run.app |
| **Backend API** (Cloud Run) | https://signalai-backend-660527428687.us-central1.run.app |
| **Nasiko control plane** (GCE) | http://8.231.108.251:9100/app/ |

Backend authenticates to Vertex AI via its Cloud Run **service account** (no API keys). The
pipeline streams over SSE (`POST /api/analyze`); the frontend renders the animated agent
pipeline and the GTM dashboard live.

## Run locally

```bash
# backend
cd backend && uv venv --python 3.12 .venv && uv pip install -e .
gcloud auth application-default login        # ADC for Vertex
uvicorn app.main:app --reload                # http://localhost:8000

# frontend
cd frontend && npm install && npm run dev     # http://localhost:3000
```

## Deploy (Cloud Run)

```bash
gcloud run deploy signalai-backend  --source backend  --region us-central1 --allow-unauthenticated \
  --set-env-vars GOOGLE_GENAI_USE_VERTEXAI=TRUE,GOOGLE_CLOUD_PROJECT=<proj>,GOOGLE_CLOUD_LOCATION=us-central1
gcloud run deploy signalai-frontend --source frontend --region us-central1 --allow-unauthenticated
```

## Status

Environment, backend, frontend and Cloud Run deployment all verified end-to-end. Nasiko A2A
agent packaging in progress.
