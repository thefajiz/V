from pydantic import BaseModel, EmailStr, Field
from typing import List, Dict, Any, Optional
import datetime # Import datetime

class ChatRequest(BaseModel):
    message: str
    user_id: str
    session_id: Optional[str] = None # Add optional session_id

class ChatResponse(BaseModel):
    message: str
    session_id: str
    is_critical: bool = False

class ChatHistory(BaseModel):
    user_id: str
    role: str # 'user' or 'assistant'
    content: str

class ChatMessage(BaseModel):
    role: str
    content: str

class HistoryResponse(BaseModel):
    history: List[ChatMessage] # Use ChatMessage model

class UserResponse(BaseModel):
    user_id: str
    email: EmailStr # Add email to user response
    full_name: Optional[str] = None # Add full_name

# --- Authentication Models ---

class UserBase(BaseModel):
    email: EmailStr
    full_name: Optional[str] = None # Add full_name

class UserCreate(UserBase):
    password: str

class UserInDB(UserBase):
    id: str = Field(alias="_id") # Use MongoDB's _id
    hashed_password: str

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    user_id: str

class LoginRequest(BaseModel):
    username: EmailStr # Use email as username
    password: str

# --- Session Models ---
class SessionSummary(BaseModel):
    session_id: str = Field(alias="_id") # Assuming session ID is the primary identifier
    # Add other fields if needed, like first message summary or timestamp
    last_updated: Optional[datetime.datetime] = None
    title: Optional[str] = None # Optional title, maybe first user message

class SessionListResponse(BaseModel):
    sessions: List[SessionSummary] 