"""Search provider abstraction.

The orchestration logic only depends on the SearchProvider interface, so the
live providers can be mocked or swapped (mandated by the spec) without touching
any agent code.
"""
from __future__ import annotations

from ..config import settings
from .base import SearchProvider, SearchResult
from .mock import MockSearchProvider


def get_search_provider() -> SearchProvider:
    if settings.search_provider == "live":
        # Live providers (Reddit/X/Quora/HN) plug in here behind the same
        # interface. Falls back to mock until configured.
        try:
            from .live import LiveSearchProvider  # noqa: WPS433

            return LiveSearchProvider()
        except Exception:
            return MockSearchProvider()
    return MockSearchProvider()


__all__ = ["SearchProvider", "SearchResult", "get_search_provider"]
