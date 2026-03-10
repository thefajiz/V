import os
from dotenv import load_dotenv
from typing import List
from pydantic_settings import BaseSettings

load_dotenv()

class Settings(BaseSettings):
    # JWT Settings
    secret_key: str = os.getenv("SECRET_KEY", "your-secret-key-here")
    admin_secret_key: str = os.getenv("ADMIN_SECRET_KEY", "your-admin-secret-key-here")
    algorithm: str = os.getenv("ALGORITHM", "HS256")
    access_token_expire_minutes: int = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "60"))
    admin_access_token_expire_minutes: int = int(os.getenv("ADMIN_ACCESS_TOKEN_EXPIRE_MINUTES", "120"))

    # MongoDB Settings
    mongodb_url: str = os.getenv("MONGODB_URL", "mongodb://localhost:27017")
    mongo_uri: str = os.getenv("MONGO_URI", "")
    database_name: str = os.getenv("DATABASE_NAME", "vchat")
    messages_collection_name: str = os.getenv("MESSAGES_COLLECTION_NAME", "messages")
    users_collection_name: str = os.getenv("USERS_COLLECTION_NAME", "users")
    instructions_collection_name: str = os.getenv("INSTRUCTIONS_COLLECTION_NAME", "instructions")
    tasks_collection_name: str = os.getenv("TASKS_COLLECTION_NAME", "tasks")
    exercises_collection_name: str = os.getenv("EXERCISES_COLLECTION_NAME", "exercises")
    critical_messages_collection_name: str = os.getenv("CRITICAL_MESSAGES_COLLECTION_NAME", "critical_messages")

    # CORS Settings
    cors_origins: List[str] = [
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ]

    # Critical Message Keywords
    critical_keywords: List[str] = [
        "suicide",
        "kill myself",
        "end my life",
        "want to die",
        "harm myself"
    ]

    # Admin Settings
    admin_password_hash: str = os.getenv("ADMIN_PASSWORD_HASH", "")

    # Google API Settings
    google_api_key: str = os.getenv("GOOGLE_API_KEY", "")

    class Config:
        env_file = ".env"
        env_file_encoding = 'utf-8'

settings = Settings() 