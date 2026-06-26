"""Run the full pipeline once and print streamed events (local Vertex smoke test).

Usage:  python -m scripts.smoke_pipeline "https://example-startup.com"
"""
from __future__ import annotations

import asyncio
import json
import sys

# allow running from backend/ root
sys.path.insert(0, ".")

from app.orchestrator import run_pipeline  # noqa: E402
from app.schemas import AnalyzeRequest  # noqa: E402


async def main() -> None:
    arg = sys.argv[1] if len(sys.argv) > 1 else "an AI tool that writes cold emails for B2B sales teams"
    req = AnalyzeRequest(url=arg) if arg.startswith("http") else AnalyzeRequest(description=arg)
    report = None
    async for evt in run_pipeline(req):
        t = evt.get("type")
        if t == "agent_status":
            print(f"[{evt['agent']:<11}] {evt['status']}")
        elif t == "report":
            report = evt["data"]
        elif t == "error":
            print("ERROR:", evt["message"])
        elif t == "done":
            print("PIPELINE DONE")
    if report:
        plan = report["plan"]
        print("\nGTM score:", plan["gtm_score"])
        print("Summary:", plan["summary"])
        print("First 10 actions:")
        for i, a in enumerate(plan["first_10_actions"], 1):
            print(f"  {i}. {a}")
        print(f"\n(scored discussions: {len(report['intent']['scored'])}, "
              f"outreach drafts: {len(report['outreach']['suggestions'])}, "
              f"competitor opps: {len(report['competitors']['opportunities'])})")


if __name__ == "__main__":
    asyncio.run(main())
