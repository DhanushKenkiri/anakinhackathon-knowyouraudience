"""Client for the anakin.io API — the scraping/data layer for knowyouraudience.ai.

Wraps the two products the Anakin Blitz hackathon centers on:
  * Universal Scraper — POST /v1/url-scraper  -> poll GET /v1/url-scraper/{jobId}
  * Wire API          — POST /v1/wire/task    -> poll GET /v1/wire/jobs/{job_id}
Plus the synchronous AI Search (POST /v1/search) for sources Wire doesn't
natively cover (Quora, X). Auth header: `X-API-Key: ask_...`.

All calls are synchronous (httpx.Client) and resilient — failures raise
AnakinError so callers can fall back gracefully. Agents invoke these through
asyncio.to_thread so the event loop stays responsive while jobs run.
"""
from __future__ import annotations

import time
from urllib.parse import urlsplit

import httpx

from .config import settings

_DONE = {"completed", "succeeded", "success", "done", "finished"}
_FAILED = {"failed", "error", "cancelled", "canceled"}


class AnakinError(RuntimeError):
    """Raised when an anakin.io call fails or times out."""


def configured() -> bool:
    return bool(settings.anakin_api_key)


def _headers() -> dict:
    return {"X-API-Key": settings.anakin_api_key, "Content-Type": "application/json"}


def _base() -> str:
    return settings.anakin_base_url.rstrip("/")


def _poll(client: httpx.Client, url: str, *, timeout: float, interval: float = 1.5) -> dict:
    deadline = time.time() + timeout
    while time.time() < deadline:
        r = client.get(url, headers=_headers(), timeout=30)
        if r.status_code == 200:
            d = r.json()
            st = str(d.get("status", "")).lower()
            if st in _DONE:
                return d
            if st in _FAILED:
                raise AnakinError(f"anakin job failed: {str(d)[:200]}")
        time.sleep(interval)
    raise AnakinError("anakin job timed out")


def scrape_markdown(url: str, *, timeout: float = 75.0) -> str:
    """Universal Scraper -> clean markdown for a page (browser-mode, zero-block)."""
    if not configured():
        raise AnakinError("ANAKIN_API_KEY not configured")
    with httpx.Client() as c:
        r = c.post(
            f"{_base()}/url-scraper",
            headers=_headers(),
            json={"url": url, "format": "markdown"},
            timeout=40,
        )
        if r.status_code not in (200, 201, 202):
            raise AnakinError(f"scrape submit {r.status_code}: {r.text[:160]}")
        sub = r.json()
        if sub.get("markdown"):  # synchronous (cached) completion
            return sub["markdown"]
        job = sub.get("jobId") or sub.get("job_id") or sub.get("id")
        if not job:
            raise AnakinError(f"scrape: no job id in {str(sub)[:160]}")
        done = _poll(c, f"{_base()}/url-scraper/{job}", timeout=timeout)
        return done.get("markdown") or done.get("cleanedHtml") or ""


def wire_task(action_id: str, params: dict, *, timeout: float = 60.0, retries: int = 1) -> dict:
    """Run a Wire action (pre-built site action) and return its inner data payload.

    Reddit/HN scraping can intermittently fail (RSS rate limits); transient
    errors (and failed jobs, which cost 0 credits) are retried once.
    """
    if not configured():
        raise AnakinError("ANAKIN_API_KEY not configured")
    last: Exception | None = None
    for attempt in range(retries + 1):
        try:
            with httpx.Client() as c:
                r = c.post(
                    f"{_base()}/wire/task",
                    headers=_headers(),
                    json={"action_id": action_id, "params": params},
                    timeout=40,
                )
                if r.status_code not in (200, 201, 202):
                    raise AnakinError(f"wire submit {r.status_code}: {r.text[:160]}")
                sub = r.json()
                poll = sub.get("poll_url")
                job = sub.get("job_id") or sub.get("jobId") or sub.get("id")
                if poll and poll.startswith("http"):
                    poll_url = poll
                elif poll:
                    # poll_url is root-relative and already includes the /v1 prefix
                    sp = urlsplit(_base())
                    poll_url = f"{sp.scheme}://{sp.netloc}{poll}"
                else:
                    poll_url = f"{_base()}/wire/jobs/{job}"
                done = _poll(c, poll_url, timeout=timeout)
                # Result is nested: {status, data:{status:"ok", data:{...actual...}}}
                data = done.get("data")
                if isinstance(data, dict) and isinstance(data.get("data"), dict):
                    return data["data"]
                return data if isinstance(data, dict) else {}
        except AnakinError as exc:
            last = exc
            transient = any(t in str(exc) for t in ("EXECUTION_FAILED", "scraper_error", "timed out", "429"))
            if attempt < retries and transient:
                time.sleep(1.2)
                continue
            raise
    raise last if last else AnakinError("wire_task failed")


def search(prompt: str, *, timeout: float = 40.0) -> list[dict]:
    """Synchronous AI web search -> [{title, url, snippet, date}, ...]."""
    if not configured():
        raise AnakinError("ANAKIN_API_KEY not configured")
    with httpx.Client() as c:
        r = c.post(f"{_base()}/search", headers=_headers(), json={"prompt": prompt}, timeout=timeout)
        if r.status_code != 200:
            raise AnakinError(f"search {r.status_code}: {r.text[:160]}")
        return r.json().get("results", []) or []


__all__ = ["AnakinError", "configured", "scrape_markdown", "wire_task", "search"]
