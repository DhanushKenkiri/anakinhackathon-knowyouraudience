"""Deterministic synthetic search provider.

Generates plausible public discussions so the full pipeline runs without any
external/rate-limited APIs during the hackathon. Same interface as a live
provider, so it can be swapped via SEARCH_PROVIDER=live.
"""
from __future__ import annotations

import random

from .base import SearchProvider, SearchResult

_SUBREDDITS = ["r/startups", "r/SaaS", "r/Entrepreneur", "r/marketing", "r/sales", "r/smallbusiness", "r/growmybusiness"]
_QUORA = ["Quora · Startups", "Quora · SaaS", "Quora · B2B Marketing"]
_X = ["X · #buildinpublic", "X · #SaaS", "X · #marketing", "X · #founders"]
_HN = ["Hacker News · Ask HN", "Hacker News · Show HN"]
_COMPETITORS = ["Clay", "Apollo", "HubSpot", "Outreach", "Notion", "Zapier", "Airtable"]

_TEMPLATES = [
    "Struggling with {kw} -what are people actually using?",
    "How do you handle {kw}? our current process is painful",
    "Is anyone else frustrated by {kw}?",
    "Best way to solve {kw} in 2026?",
    "We waste hours every week on {kw}. Recommendations?",
    "Looking for an alternative to {comp} for {kw}",
    "Migrating away from {comp} -what's better for {kw}?",
]


def _source_community(source: str) -> str:
    return {
        "reddit": random.choice(_SUBREDDITS),
        "quora": random.choice(_QUORA),
        "x": random.choice(_X),
        "hackernews": random.choice(_HN),
    }.get(source, source)


class MockSearchProvider:
    """Synthetic, deterministic-per-query results."""

    def search(
        self,
        queries: list[str],
        sources: list[str] | None = None,
        limit: int = 12,
    ) -> list[SearchResult]:
        sources = sources or ["reddit", "x", "quora", "hackernews"]
        results: list[SearchResult] = []
        for q in queries:
            rnd = random.Random(hash(q) & 0xFFFFFFFF)
            kw = q.replace("alternative to", "").replace("better than", "").strip() or q
            for source in sources:
                tmpl = rnd.choice(_TEMPLATES)
                comp = rnd.choice(_COMPETITORS)
                title = tmpl.format(kw=kw, comp=comp)
                community = _source_community(source)
                slug = "".join(c for c in kw.lower() if c.isalnum())[:24] or "post"
                results.append(
                    SearchResult(
                        source=source,
                        community=community,
                        title=title,
                        url=f"https://example.com/{source}/{slug}/{rnd.randint(10000, 99999)}",
                        snippet=(
                            f"User describes a recurring problem related to '{kw}'. "
                            f"Mentions evaluating tools and asks the community for advice."
                        ),
                        author=f"user_{rnd.randint(100, 999)}",
                        engagement=rnd.randint(3, 480),
                        age_days=rnd.randint(0, 28),
                    )
                )
        # de-dupe by url, cap to limit
        seen, deduped = set(), []
        for r in results:
            if r.url in seen:
                continue
            seen.add(r.url)
            deduped.append(r)
        return deduped[:limit]


__all__ = ["MockSearchProvider"]
