"""Runtime configuration for the SignalAI backend."""
from __future__ import annotations

import os

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    # Vertex AI / Gemini
    google_cloud_project: str = "aicamp-hack-a5a388"
    google_cloud_location: str = "us-central1"
    use_vertexai: bool = True
    gemini_model: str = "gemini-2.5-flash"
    # max concurrent Gemini calls (1 = serialize; raise once quota is increased)
    llm_concurrency: int = 1

    # Nasiko
    nasiko_mode: str = "inprocess"  # inprocess | gateway
    nasiko_kong_url: str = "http://8.231.108.251:9100"

    # Search
    search_provider: str = "mock"  # mock | live

    # CORS
    cors_origins: str = "*"

    @property
    def cors_list(self) -> list[str]:
        if self.cors_origins.strip() == "*":
            return ["*"]
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]


settings = Settings()


def configure_vertex_env() -> None:
    """Export the env vars google-genai / ADK read for Vertex auth."""
    os.environ.setdefault("GOOGLE_GENAI_USE_VERTEXAI", "TRUE" if settings.use_vertexai else "FALSE")
    os.environ.setdefault("GOOGLE_CLOUD_PROJECT", settings.google_cloud_project)
    os.environ.setdefault("GOOGLE_CLOUD_LOCATION", settings.google_cloud_location)
