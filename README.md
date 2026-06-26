# SignalAI — Multi-Agent Go-To-Market Intelligence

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

## Status

Environment fully provisioned and verified (GCP billing, Vertex AI, Nasiko control plane on
GCE, ADK + Python 3.12). Application build in progress.
