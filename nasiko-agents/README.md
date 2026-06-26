# Nasiko integration

SignalAI integrates with the **Nasiko** AI-agent control plane (https://github.com/Nasiko-Labs/nasiko),
which runs as a Docker-Compose stack on a GCE VM (Kong gateway, registry, router,
redis-listener builder, MongoDB, Phoenix observability).

## `signalai-agent/` — SignalAI as a Nasiko A2A agent

A self-contained [A2A](https://github.com/a2aproject/A2A) agent (built on `a2a-sdk`) that
runs **Gemini 2.5 Flash on Vertex AI** (auth via the VM's service account — no keys). It is
deployed onto Nasiko, registered with Kong, and traced by Phoenix like any other agent.

```
signalai-agent/
├── AgentCard.json        # capabilities (also copied to Agentcard.json on deploy)
├── Dockerfile            # python:3.12-slim, port 5000
├── requirements.txt
└── src/
    ├── __main__.py       # A2A Starlette app
    └── agent_executor.py # AgentExecutor -> Gemini/Vertex -> structured GTM JSON
```

### Deploy

```bash
# from the repo root, copy the agent onto the VM's Nasiko agents dir
gcloud compute scp --recurse nasiko-agents/signalai-agent \
  nasiko-vm:~/nasiko/agents/signalai-agent --zone=asia-south1-c

# then on the VM
bash infra/deploy-nasiko-agent.sh
```

Nasiko's redis-listener builds the image, injects Phoenix observability, runs the container
on the `agents-net` network, and registers it with Kong at `/agents/signalai-agent/`.

## Gateway mode

The backend can dispatch to the Nasiko-hosted agent instead of running agents in-process:

- `GET  /api/nasiko/health`  — is the agent reachable through Kong?
- `POST /api/nasiko/analyze` — run the analysis via Nasiko (A2A `message/send` over Kong)

Set `NASIKO_KONG_URL` (e.g. `http://<vm-ip>:9100`) in the backend env. The in-process SSE
pipeline (`/api/analyze`) remains the default and always works.

> Vertex from the VM requires the instance to have the `cloud-platform` scope and its service
> account to hold `roles/aiplatform.user`.
