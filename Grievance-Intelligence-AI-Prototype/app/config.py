from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    app_env: str = "development"
    app_secret_key: str = "unsafe-development-secret"
    database_url: str = "sqlite:///./data/grievance.db"
    access_token_minutes: int = 30
    totp_issuer: str = "Grievance-Intelligence-AI"
    cors_origins: str = "http://localhost:5173,http://localhost:3000"
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

settings = Settings()
