import os
from datetime import timedelta

from dotenv import load_dotenv


load_dotenv()


class Config:
    MONGO_URI = os.environ.get("MONGO_URI")
    JWT_SECRET_KEY = os.environ.get("JWT_SECRET", "change-me")
    JWT_ACCESS_TOKEN_EXPIRES = timedelta(hours=24)
    AWS_ACCESS_KEY_ID = os.environ.get("AWS_ACCESS_KEY_ID")
    AWS_SECRET_ACCESS_KEY = os.environ.get("AWS_SECRET_ACCESS_KEY")
    AWS_REGION = os.environ.get("AWS_REGION", "us-east-1")
    S3_BUCKET_NAME = os.environ.get("S3_BUCKET_NAME")
    S3_OBJECT_VISIBILITY = os.environ.get("S3_OBJECT_VISIBILITY", "private").strip().lower()
    FLASK_ENV = os.environ.get("FLASK_ENV", "development")
    FRONTEND_URL = os.environ.get("FRONTEND_URL", "http://localhost:3000")
    EC2_PUBLIC_IP = os.environ.get("EC2_PUBLIC_IP")
    CORS_ORIGINS = [
        "http://localhost",
        "http://localhost:3000",
        "http://127.0.0.1",
        "http://127.0.0.1:3000",
    ]

    if EC2_PUBLIC_IP:
        CORS_ORIGINS.extend(
            [
                f"http://{EC2_PUBLIC_IP}",
                f"http://{EC2_PUBLIC_IP}:80",
                f"http://{EC2_PUBLIC_IP}:3000",
            ]
        )
