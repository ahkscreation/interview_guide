from functools import lru_cache
from urllib.parse import quote_plus
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    APP_NAME: str = "DevCodex Interview Prep API"
    ENVIRONMENT: str = "development"
    API_V1_PREFIX: str = "/api/v1"

    DATABASE_URL: str | None = None
    DATABASE_SERVER: str | None = None
    DATABASE_NAME: str | None = None
    DATABASE_USER: str | None = None
    DATABASE_PASSWORD: str | None = None
    DATABASE_DRIVER: str = "ODBC Driver 18 for SQL Server"
    DATABASE_TRUSTED_CONNECTION: str = "no"
    DATABASE_ENCRYPT: str = "no"
    DATABASE_TRUST_SERVER_CERTIFICATE: str = "yes"

    SECRET_KEY: str = "dev-secret-change-me"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 120

    CORS_ORIGINS: str = "http://localhost:5173,http://127.0.0.1:5173"

    ADMIN_EMAIL: str | None = None
    ADMIN_PASSWORD: str | None = None

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    @property
    def sqlalchemy_database_url(self) -> str:
        if self.DATABASE_URL:
            url = self.DATABASE_URL.strip()
            if url.startswith("postgres://"):
                return "postgresql+psycopg://" + url[len("postgres://") :]
            if url.startswith("postgresql://") and "+psycopg" not in url:
                return "postgresql+psycopg://" + url[len("postgresql://") :]
            return url

        if self.DATABASE_SERVER and self.DATABASE_NAME:
            if self.DATABASE_USER and self.DATABASE_PASSWORD is not None:
                auth_part = f"UID={self.DATABASE_USER};PWD={self.DATABASE_PASSWORD};"
            else:
                auth_part = f"Trusted_Connection={self.DATABASE_TRUSTED_CONNECTION};"

            odbc_str = (
                f"DRIVER={{{self.DATABASE_DRIVER}}};"
                f"SERVER={self.DATABASE_SERVER};"
                f"DATABASE={self.DATABASE_NAME};"
                f"{auth_part}"
                f"Encrypt={self.DATABASE_ENCRYPT};"
                f"TrustServerCertificate={self.DATABASE_TRUST_SERVER_CERTIFICATE};"
            )
            return f"mssql+pyodbc:///?odbc_connect={quote_plus(odbc_str)}"

        return "sqlite:///./interview_prep.db"

    @property
    def cors_origins_list(self) -> list[str]:
        return [o.strip() for o in self.CORS_ORIGINS.split(",") if o.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
