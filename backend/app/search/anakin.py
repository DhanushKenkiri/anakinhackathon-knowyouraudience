"""anakin.io-backed live search provider (Anakin Blitz: Wire API + Universal Scraper).

Pulls real public discussions behind the SearchProvider interface:
  * Reddit      -> Wire action `rt_search` (structured posts: title, subreddit, url, body)
  * Hacker News -> Wire action `hn_search`
  * Quora / X   -> AI Search (POST /v1/search), classified by domain

Per-query Wire jobs run in parallel via a thread pool; falls back to mock if
everything is unavailable so the orchestration never breaks.
"""
from __future__ import annotations

from concurrent.futures import ThreadPoolExecutor, as_completed
from datetime import datetime, timezone
from urllib.parse import urlparse

from .. import anakin_client as anakin
from .base import SearchResult


def _age_days(created: str) -> int:
    if not created:
        return 0
    try:
        dt = datetime.fromisoformat(str(created).replace("Z", "+00:00"))
        if dt.tzinfo is None:
            dt = dt.replace(tzinfo=timezone.utc)
        return max(0, int((datetime.now(timezone.utc) - dt).total_seconds() // 86400))
    except Exception:
        return 0


def _int(v) -> int:
    try:
        return int(v or 0)
    except Exception:
        return 0


def _reddit(query: str, limit: int = 8) -> list[SearchResult]:
    data = anakin.wire_task("rt_search", {"query": query, "sort": "relevance", "limit": limit})
    out: list[SearchResult] = []
    for p in (data.get("posts") or [])[:limit]:
        sub = p.get("subreddit") or ""
        out.append(
            SearchResult(
                source="reddit",
                community=f"r/{sub}" if sub else "reddit",
                title=(p.get("title") or "")[:220],
                url=p.get("url") or ("https://www.reddit.com" + (p.get("permalink") or "")),
                snippet=(p.get("selftext") or "")[:300],
                author=p.get("author") or "",
                engagement=_int(p.get("score")) + _int(p.get("num_comments")),
                age_days=_age_days(p.get("created_utc") or ""),
            )
        )
    return out


def _hackernews(query: str, limit: int = 6) -> list[SearchResult]:
    data = anakin.wire_task("hn_search", {"query": query})
    rows = data.get("stories") or data.get("hits") or data.get("results") or []
    out: list[SearchResult] = []
    for s in rows[:limit]:
        sid = s.get("id") or s.get("objectID") or ""
        out.append(
            SearchResult(
                source="hackernews",
                community="Hacker News",
                title=(s.get("title") or "")[:220],
                url=s.get("url") or s.get("story_url") or f"https://news.ycombinator.com/item?id={sid}",
                snippet=(s.get("text") or s.get("story_text") or "")[:300],
                author=s.get("author") or s.get("by") or "",
                engagement=_int(s.get("points") or s.get("score")) + _int(s.get("num_comments") or s.get("descendants")),
                age_days=_age_days(str(s.get("created_at") or "")),
            )
        )
    return out


def _classify(url: str) -> tuple[str, str]:
    parsed = urlparse(url)
    host = parsed.netloc.lower()
    if "reddit.com" in host:
        path = [p for p in parsed.path.split("/") if p]
        sub = f"r/{path[1]}" if len(path) > 1 and path[0] == "r" else "reddit"
        return "reddit", sub
    if "ycombinator.com" in host:
        return "hackernews", "Hacker News"
    if "quora.com" in host:
        return "quora", "Quora"
    if "x.com" in host or "twitter.com" in host:
        return "x", "X"
    return "web", host or "web"


def _ai_search(prompt: str) -> list[SearchResult]:
    out: list[SearchResult] = []
    for it in anakin.search(prompt):
        url = it.get("url") or ""
        if not url:
            continue
        source, community = _classify(url)
        out.append(
            SearchResult(
                source=source,
                community=community,
                title=(it.get("title") or "")[:220],
                url=url,
                snippet=(it.get("snippet") or "")[:300],
            )
        )
    return out


def _safe(fn):
    try:
        return fn()
    except Exception:
        return []


class AnakinSearchProvider:
    """Live public-discussion search powered by anakin.io Wire + Search."""

    def __init__(self) -> None:
        if not anakin.configured():
            raise RuntimeError("ANAKIN_API_KEY not configured")

    def search(
        self,
        queries: list[str],
        sources: list[str] | None = None,
        limit: int = 12,
    ) -> list[SearchResult]:
        requested = sources or ["reddit", "x", "quora", "hackernews"]
        qs = [q for q in queries if q][:5]

        jobs = []
        if "reddit" in requested:
            jobs += [(lambda q=q: _reddit(q)) for q in qs[:4]]
        if "hackernews" in requested:
            jobs += [(lambda q=q: _hackernews(q)) for q in qs[:1]]
        if any(s in requested for s in ("quora", "x")):
            jobs += [(lambda q=q: _ai_search(f"{q} site:quora.com OR site:x.com")) for q in qs[:1]]

        results: list[SearchResult] = []
        seen: set[str] = set()

        def add(items: list[SearchResult]) -> None:
            for r in items:
                if r.url and r.url not in seen:
                    seen.add(r.url)
                    results.append(r)

        # Run jobs in parallel but cap total wait so one slow call can't stall the
        # whole pipeline — collect whatever has completed within the budget.
        budget = 40.0
        ex = ThreadPoolExecutor(max_workers=min(8, max(1, len(jobs))))
        futures = [ex.submit(_safe, j) for j in jobs]
        try:
            for fut in as_completed(futures, timeout=budget):
                add(fut.result())
                if len(results) >= limit * 2:
                    break
        except Exception:
            pass  # as_completed timeout -> use what we have
        finally:
            ex.shutdown(wait=False, cancel_futures=True)

        if not results:
            from .mock import MockSearchProvider

            return MockSearchProvider().search(queries, sources, limit)
        return results[:limit]


__all__ = ["AnakinSearchProvider"]
