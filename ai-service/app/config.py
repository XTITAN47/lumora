from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    app_name: str = "Lumora AI Service"

    model_config = {
        "env_file": ".env"
    }


settings = Settings()