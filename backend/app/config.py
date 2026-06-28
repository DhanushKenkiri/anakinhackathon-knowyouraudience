"""Runtime configuration for the knowyouraudience.ai backend (AWS Bedrock + anakin.io)."""
from __future__ import annotations

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    # --- AWS Bedrock (Amazon Nova) ---
    aws_region: str = "us-east-1"
    # Inference-profile ids. Nova Pro = best reasoning; Nova Lite = faster/cheaper.
    bedrock_model: str = "us.amazon.nova-pro-v1:0"
    bedrock_model_fast: str = "us.amazon.nova-lite-v1:0"
    # max concurrent Bedrock calls (raise as account TPM quota allows)
    llm_concurrency: int = 4

    # --- anakin.io scraping / search ---
    anakin_api_key: str = ""
    anakin_base_url: str = "https://api.anakin.io/v1"

    # --- search provider: anakin (live scraping) | mock (synthetic fallback) ---
    search_provider: str = "anakin"

    # --- CORS (comma-separated origins, or *) ---
    cors_origins: str = "*"

    @property
    def cors_list(self) -> list[str]:
        if self.cors_origins.strip() == "*":
            return ["*"]
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]


settings = Settings()
