"""Search provider interface."""
from __future__ import annotations

from typing import Protocol

from pydantic import BaseModel, Field


class SearchResult(BaseModel):
    source: str = ""        # reddit | x | quora | hackernews
    community: str = ""     # subreddit / topic / forum
    title: str = ""
    url: str = ""
    snippet: str = ""
    author: str = ""
    engagement: int = 0     # upvotes / likes / comments (normalized count)
    age_days: int = 0       # how old the post is


class SearchProvider(Protocol):
    """Any provider that can return public discussions for a set of queries."""

    def search(
        self,
        queries: list[str],
        sources: list[str] | None = None,
        limit: int = 12,
    ) -> list[SearchResult]:
        ...
