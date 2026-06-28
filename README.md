# knowyouraudience.ai — Multi-Agent Go-To-Market Intelligence

knowyouraudience.ai helps founders find customers who are **already** describing the pain their
product solves. Instead of manually combing Reddit, X, Quora and Hacker News, knowyouraudience.ai
runs an orchestrated team of specialized AI agents that discover the highest-value
conversations to engage — and tells you exactly what to say.

> This is **not** a chatbot. It is an orchestrated multi-agent intelligence system.

Built for **Anakin Blitz** — a 6-hour sprint to build something real with the
**Anakin Wire API** and the **Anakin Universal Scraper**.

---

## What it does

You give knowyouraudience.ai a **landing-page URL** or a **one-line product description** and press
**Analyze Startup**. Six specialist agents then execute as a live, animated pipeline and
return a prioritized go-to-market report:

- **Ideal customer profile** and customer personas
- **Pain points** and the exact keywords real customers use
- **Communities & high-intent discussions** (scored 0–100 for buying intent)
- **Competitor-replacement openings** ("alternative to …", "better than …")
- **Ready-to-send outreach** — Reddit replies, X posts, cold DMs, follow-ups
- A **GTM action plan** with the first 10 things to do tomorrow

---

## Architecture

| Layer | Technology |
|-------|-----------|
| Reasoning | **AWS Bedrock — Amazon Nova** (`nova-pro` for reasoning, `nova-lite` for repair) |
| Scraping / discovery | **anakin.io** — **Universal Scraper** + **Wire API** + AI Search |
| Backend | Python · **FastAPI** · SSE streaming |
| Frontend | **Next.js** · TailwindCSS · Framer Motion |
| Deploy | **AWS Lambda** (Web Adapter + Function URL streaming) · **S3 + CloudFront** |
| Cost model | **Scale-to-zero** — ~$0 when idle, pay only per request + tokens |

### The six-agent pipeline

Organized on the **scout → critic → delivery → synthesizer** principle. The Orchestrator
never answers the user; it only coordinates the specialists, each of which is an
independent agent with its own prompt, responsibility and structured-JSON contract.

```
              ┌──────────────────────────┐
   URL / desc │  Product Intelligence    │  scout   ← Anakin Universal Scraper (landing page → markdown)
        ──────▶│  ICP · pains · keywords  │
              └────────────┬─────────────┘
                 ┌─────────┴─────────┐
        scout    │                   │   scout
  ┌──────────────▼──────┐   ┌────────▼─────────────┐
  │ Community Discovery │   │ Competitor Opportunity│   ← Anakin Wire (rt_search / hn_search) + Search
  └──────────┬──────────┘   └────────┬─────────────┘
             │                       │
   ┌─────────▼──────────┐            │
   │   Buying Intent     │  critic   │
   │   (0–100 scoring)   │           │
   └─────────┬──────────┘            │
   ┌─────────▼──────────┐            │
   │ Outreach Strategy   │ delivery  │
   └─────────┬──────────┘            │
   ┌─────────▼───────────────────────▼─┐
   │   GTM Planner  (synthesizer)       │  ← combines everything into the final report
   └────────────────────────────────────┘
```

`Community` and `Competitor` run in parallel. Everything streams to the browser over SSE
(`POST /api/analyze`), so the UI shows each agent flip from *running* → *complete* live.

---

## How Anakin powers knowyouraudience.ai

knowyouraudience.ai leans on **both** flagship Anakin products, plus AI Search, behind a single
`SearchProvider` interface (`backend/app/anakin_client.py`):

| Anakin product | Where it's used | Endpoint |
|----------------|-----------------|----------|
| **Universal Scraper** | Product agent scrapes the startup's landing page to clean markdown (zero-block, browser mode) | `POST /v1/url-scraper` → poll |
| **Wire API** | Community/Competitor agents pull **structured Reddit & Hacker News discussions** | `POST /v1/wire/task` (`rt_search`, `hn_search`) → poll |
| **AI Search** | Quora / X coverage Wire doesn't natively map | `POST /v1/search` |

Wire jobs run in parallel with a latency budget and a transient-retry (Reddit RSS can rate
limit; failed jobs cost 0 credits), so discovery stays fast and reliable. End-to-end a full
6-agent analysis completes in **~55 s** with real, sourced discussions.

### Anakin MCP server

`.mcp.json` registers Anakin's MCP server (`@anakin-io/mcp`, tools: `scrape`, `search`,
`map`, `crawl`, `agentic_search`, `wire_action`) for any MCP-capable client (Claude, Cursor,
VS Code…). Set `ANAKIN_API_KEY` in your environment and the tools light up. (The deployed
Lambda uses the REST client directly — an MCP stdio subprocess isn't appropriate in Lambda.)

---

## Run locally

```bash
# 1. Backend (Python 3.12)
cd backend
python -m venv .venv && .venv/Scripts/activate        # or: source .venv/bin/activate
pip install -r requirements.txt

# create backend/.env
cat > .env <<'ENV'
AWS_REGION=us-east-1
BEDROCK_MODEL=us.amazon.nova-pro-v1:0
SEARCH_PROVIDER=anakin
ANAKIN_API_KEY=ask_your_key_here
CORS_ORIGINS=*
ENV

# AWS creds for Bedrock (any of: env vars, `aws configure`, or a named profile)
export AWS_PROFILE=your_profile
uvicorn app.main:app --reload                          # http://localhost:8000

# 2. Frontend
cd ../frontend
npm install
echo "NEXT_PUBLIC_API_URL=http://localhost:8000" > .env.local
npm run dev                                            # http://localhost:3000
```

**Requirements:** an AWS account with Bedrock access to **Amazon Nova** models in
`us-east-1` (first-party Nova needs no Marketplace subscription), and an Anakin API key
(free, 500 credits, no card — [anakin.io](https://anakin.io)).

---

## Deploy to AWS (scale-to-zero)

The backend ships as a **Lambda** fronted by a **Function URL in streaming mode** (via the
AWS **Lambda Web Adapter**, so SSE works); the frontend is a static **Next.js** export on
**S3 + CloudFront**. Idle cost is effectively **$0** — you pay only per request and per
Bedrock token.

```bash
# backend  -> Lambda (container) + Function URL (streaming)
ANAKIN_API_KEY=ask_xxx ./deploy/deploy-backend.sh

# frontend -> static export to S3 (+ CloudFront for HTTPS)
NEXT_PUBLIC_API_URL=<lambda-function-url> ./deploy/deploy-frontend.sh
```

> **Tip:** the backend deploy builds a container image. If you don't have Docker locally,
> run `deploy/deploy-backend.sh` from **AWS CloudShell** (browser-based, Docker + your
> account auth preinstalled) — clone the repo there and run it.

The Lambda execution role is granted `bedrock:InvokeModel*`; `ANAKIN_API_KEY` is a Lambda
environment variable. The frontend static export needs `output: "export"` in
`next.config` (all pages are client components, so it exports cleanly); alternatively host
it on **AWS Amplify**, which builds Next.js natively. See [`deploy/`](deploy/) for scripts.

---

## Project structure

```
backend/
  app/
    main.py            FastAPI app (SSE /api/analyze, /health, /api/agents)
    orchestrator.py    coordinates the 6 agents, streams events
    runtime.py         Bedrock (Amazon Nova) Converse engine + structured JSON
    anakin_client.py   anakin.io client (Universal Scraper · Wire · Search)
    agents/            product · community · competitor · intent · outreach · planner
    search/            provider interface (anakin → mock fallback)
    schemas.py         shared structured I/O contracts
frontend/              Next.js app (animated pipeline + GTM dashboard)
deploy/                AWS Lambda + S3/CloudFront deploy scripts
.mcp.json              Anakin MCP server registration
```

---

## Lineage

knowyouraudience.ai's multi-agent orchestration and the scout/critic/delivery/synthesizer pattern grew
out of an earlier open-source prototype of the same idea, originally built on a Google ADK +
Gemini stack with an agent control plane. This edition is a clean rewire of that groundwork
onto **AWS Bedrock (Amazon Nova)** for reasoning and **anakin.io** for scraping and
discovery.

## License

Apache-2.0.
