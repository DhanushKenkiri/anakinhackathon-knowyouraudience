"""Search provider abstraction.

The orchestration logic only depends on the SearchProvider interface, so the
live providers can be mocked or swapped without touching any agent code.

anakin -> (anakin.io API) -> DuckDuckGo live -> mock
live   -> DuckDuckGo live -> mock
mock   -> mock
"""
from __future__ import annotations

from ..config import settings
from .base import SearchProvider, SearchResult
from .mock import MockSearchProvider


def get_search_provider() -> SearchProvider:
    """Pick a search provider, degrading gracefully so the pipeline never breaks."""
    if settings.search_provider == "anakin":
        try:
            from .anakin import AnakinSearchProvider  # noqa: WPS433

            return AnakinSearchProvider()
        except Exception:
            pass  # no key / import issue -> try DDG live, then mock

    if settings.search_provider in ("anakin", "live"):
        try:
            from .live import LiveSearchProvider  # noqa: WPS433

            return LiveSearchProvider()
        except Exception:
            return MockSearchProvider()

    return MockSearchProvider()


__all__ = ["SearchProvider", "SearchResult", "get_search_provider"]
