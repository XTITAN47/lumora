import os
import tempfile
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    aws_region: str = "eu-north-1"
    sqs_queue_url: str = ""
    s3_bucket: str = ""
    internal_secret: str = ""
    spring_base_url: str = "http://localhost:8080"
    openai_api_key: str = ""
    tavily_api_key: str = ""
    ytdlp_proxy: str = ""
    temp_dir: str = os.path.join(tempfile.gettempdir(), "lecturelens")
    
    aws_access_key_id: str | None = None
    aws_secret_access_key: str | None = None
    aws_endpoint_url: str | None = None

    model_config = {"env_file": ".env"}

    @property
    def get_aws_endpoint_url(self):
        return self.aws_endpoint_url if self.aws_endpoint_url else None


settings = Settings()
