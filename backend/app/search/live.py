"""DuckDuckGo-backed live search provider - real public discussions, no paid APIs.

- DuckDuckGo via the open-source `ddgs` library with site-targeted queries across
  Reddit, X/Twitter, Quora, and Hacker News.
- Reddit official `/search.json` is also tried to enrich results with real
  scores and recency when the host is not rate-limited.

Falls back to the mock provider if everything comes back empty, so the
orchestration never breaks.
"""
from __future__ import annotations

from datetime import datetime, timezone
from urllib.parse import quote, urlparse

import httpx

from .base import SearchResult

_UA = "knowyouraudience.ai/1.0 (GTM research bot; +https://github.com/DhanushKenkiri/nasiko-hackathon)"

_SOURCE_SITES: dict[str, tuple[str, ...]] = {
    "reddit": ("reddit.com",),
    "x": ("x.com", "twitter.com"),
    "quora": ("quora.com",),
    "hackernews": ("news.ycombinator.com",),
}


def _subreddit(url: str) -> str:
    parts = [p for p in urlparse(url).path.split("/") if p]
    if "r" in parts:
        i = parts.index("r")
        if i + 1 < len(parts):
            return f"r/{parts[i + 1]}"
    return "reddit"


def _classify(url: str) -> tuple[str, str]:
    host = urlparse(url).netloc.lower()
    if "reddit.com" in host:
        return "reddit", _subreddit(url)
    if "ycombinator.com" in host:
        return "hackernews", "Hacker News"
    if "quora.com" in host:
        return "quora", "Quora"
    if "x.com" in host or "twitter.com" in host:
        return "x", "X"
    return "web", host or "web"


class LiveSearchProvider:
    def __init__(self) -> None:
        try:
            from ddgs import DDGS  # noqa: WPS433

            self._DDGS = DDGS
        except Exception:
            self._DDGS = None

    def _ddg(self, site: str, query: str, n: int = 5) -> list[SearchResult]:
        if not self._DDGS:
            return []
        out: list[SearchResult] = []
        try:
            with self._DDGS() as ddgs:
                for hit in ddgs.text(f"site:{site} {query}", max_results=n) or []:
                    link = hit.get("href") or hit.get("url") or ""
                    if not link:
                        continue
                    source, community = _classify(link)
                    if source == "web":
                        continue
                    out.append(
                        SearchResult(
                            source=source,
                            community=community,
                            title=(hit.get("title") or "")[:220],
                            url=link,
                            snippet=(hit.get("body") or "")[:300],
                        )
                    )
        except Exception:
            pass
        return out

    def _reddit_json(self, query: str, n: int = 6) -> list[SearchResult]:
        url = f"https://www.reddit.com/search.json?q={quote(query)}&limit={n}&sort=relevance&t=year"
        out: list[SearchResult] = []
        try:
            resp = httpx.get(url, headers={"User-Agent": _UA}, timeout=12, follow_redirects=True)
            if resp.status_code != 200:
                return out
            for child in resp.json().get("data", {}).get("children", []):
                data = child.get("data", {})
                created = data.get("created_utc", 0) or 0
                age_days = (
                    int((datetime.now(timezone.utc).timestamp() - created) / 86400)
                    if created
                    else 0
                )
                out.append(
                    SearchResult(
                        source="reddit",
                        community=f"r/{data.get('subreddit', '')}",
                        title=(data.get("title") or "")[:220],
                        url="https://www.reddit.com" + (data.get("permalink") or ""),
                        snippet=(data.get("selftext") or "")[:300],
                        author=data.get("author", "") or "",
                        engagement=int(data.get("score", 0) or 0)
                        + int(data.get("num_comments", 0) or 0),
                        age_days=age_days,
                    )
                )
        except Exception:
            pass
        return out

    def search(
        self,
        queries: list[str],
        sources: list[str] | None = None,
        limit: int = 12,
    ) -> list[SearchResult]:
        qs = [q for q in queries if q][:5]
        requested_sources = sources or ["reddit", "x", "quora", "hackernews"]
        results: list[SearchResult] = []
        seen: set[str] = set()

        def add(items: list[SearchResult]) -> None:
            for result in items:
                if result.url and result.url not in seen:
                    seen.add(result.url)
                    results.append(result)

        if "reddit" in requested_sources:
            for q in qs[:4]:
                add(self._ddg("reddit.com", q, n=5))
            for q in qs[:2]:
                add(self._reddit_json(q, n=6))

        for source in requested_sources:
            if source == "reddit":
                continue
            for site in _SOURCE_SITES.get(source, ()):
                for q in qs[:2]:
                    add(self._ddg(site, q, n=3))

        if not results:
            from .mock import MockSearchProvider

            return MockSearchProvider().search(queries, sources, limit)
        return results[:limit]


__all__ = ["LiveSearchProvider"]
