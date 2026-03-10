from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime
import uuid # For default ID generation if needed

# --- Admin Authentication ---

class AdminLoginRequest(BaseModel):
    """Request model for admin login."""
    password: str

class AdminTokenData(BaseModel):
    """Data structure expected within the admin JWT payload."""
    sub: str # Subject (e.g., admin identifier like 'admin_user')
    is_admin: bool = True

# --- System Instructions ---

class InstructionsResponse(BaseModel):
    """Response model for fetching system instructions."""
    instructions: str

class InstructionsUpdateRequest(BaseModel):
    """Request model for updating system instructions."""
    instructions: str

# --- Critical Messages ---

class CriticalMessage(BaseModel):
    """Model representing a single critical message stored in the DB."""
    # Use Field alias for MongoDB's default '_id' if using Motor/Mongo directly
    # Or map it in your DB layer if using an ODM
    id: str = Field(default_factory=lambda: str(uuid.uuid4()), alias="_id")
    user_id: str
    text: str
    timestamp: datetime = Field(default_factory=datetime.utcnow)

    # Allow population by alias when reading from DB
    model_config = {
        "populate_by_name": True,
        "json_schema_extra": {
            "examples": [
                {
                    "_id": "uuid-goes-here",
                    "user_id": "user-uuid-goes-here",
                    "text": "I need urgent help right now.",
                    "timestamp": "2023-10-27T10:00:00Z"
                }
            ]
        }
    }

class CriticalMessageListResponse(BaseModel):
    """Response model for listing critical messages."""
    messages: List[CriticalMessage] 