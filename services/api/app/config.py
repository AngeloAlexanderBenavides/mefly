from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "me Fly API"
    app_version: str = "0.1.0"
    allowed_origins: str = (
        "http://localhost:8081,http://localhost:19006,"
        "http://localhost:3000,http://127.0.0.1:8081"
    )
    ai_provider: str = "local_stub"
    tryon_provider: str = "auto"
    fashn_api_key: str = ""
    gemini_api_key: str = ""
    fal_key: str = ""
    supabase_url: str = ""
    supabase_service_role_key: str = ""
    weather_timeout_seconds: float = 6.0

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    @property
    def cors_origins(self) -> list[str]:
        return [o.strip() for o in self.allowed_origins.split(",") if o.strip()]


settings = Settings()
