"""SignalAI A2A agent entry point (Nasiko-deployable). Runs on port 5000."""
import logging
import os

import click
import uvicorn
from a2a.server.apps import A2AStarletteApplication
from a2a.server.request_handlers import DefaultRequestHandler
from a2a.server.tasks import InMemoryTaskStore
from a2a.types import AgentCapabilities, AgentCard, AgentSkill
from starlette.applications import Starlette

from agent_executor import SignalAIAgentExecutor  # type: ignore[import-not-found]

logging.basicConfig(level=logging.INFO)


@click.command()
@click.option("--host", "host", default="localhost")
@click.option("--port", "port", default=5000)
def main(host: str, port: int):
    project = os.getenv("GOOGLE_CLOUD_PROJECT", "aicamp-hack-a5a388")
    location = os.getenv("GOOGLE_CLOUD_LOCATION", "us-central1")
    model = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")

    skill = AgentSkill(
        id="gtm-intelligence",
        name="GTM Intelligence",
        description="Produce a go-to-market intelligence report for a startup (ICP, pain points, "
        "communities, buying-intent discussions, competitor openings, outreach, action plan).",
        tags=["gtm", "sales", "marketing", "research", "intent"],
        examples=["https://linear.app", "An AI tool that writes cold emails for B2B sales teams"],
    )
    card = AgentCard(
        name="SignalAI GTM Agent",
        description="SignalAI multi-agent GTM intelligence, powered by Gemini 2.5 Flash on Vertex AI.",
        url=f"http://{host}:{port}/",
        version="1.0.0",
        default_input_modes=["text"],
        default_output_modes=["text"],
        capabilities=AgentCapabilities(streaming=True),
        skills=[skill],
    )

    executor = SignalAIAgentExecutor(project=project, location=location, model=model)
    handler = DefaultRequestHandler(agent_executor=executor, task_store=InMemoryTaskStore())
    a2a_app = A2AStarletteApplication(agent_card=card, http_handler=handler)
    app = Starlette(routes=a2a_app.routes())
    uvicorn.run(app, host=host, port=port)


if __name__ == "__main__":
    main()
