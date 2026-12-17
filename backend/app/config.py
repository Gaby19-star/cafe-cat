from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    database_url: str = "sqlite:///./coffee.db"
    secret_key: str = "dev-secret-change-me"
    debug: bool = True
    cors_origins: str = "http://localhost:5173,http://localhost:5174,http://127.0.0.1:5173,http://127.0.0.1:5174"
    upload_dir: str = "./uploads"
    admin_email: str = "admin@coffeecat.com"
    admin_password: str = "Admin1234!"
    seed_on_startup: bool = True
    access_token_days: int = 7
    shipping_fee: float = 1.5
    estimated_minutes: int = 18
    max_upload_mb: int = 5


settings = Settings()
