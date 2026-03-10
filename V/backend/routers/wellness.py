from fastapi import APIRouter, Depends, HTTPException
from typing import List, Union
from models.user import UserInDB
from security import get_current_active_user
from pydantic import BaseModel, validator
from datetime import datetime

router = APIRouter(prefix="/wellness", tags=["wellness"])

class LoginAssessment(BaseModel):
    user_id: str = None  # Will be set by backend
    feeling: Union[int, str]  # Accept both int and string
    wellness_goal: str
    timestamp: datetime = None  # Will be set by backend

    @validator('feeling')
    def validate_feeling(cls, v):
        if isinstance(v, str):
            # Map string values to numbers
            feeling_map = {
                'very_bad': 2,
                'bad': 4,
                'neutral': 6,
                'good': 8,
                'very_good': 10
            }
            return feeling_map.get(v.lower(), 6)  # Default to neutral
        return v

    @validator('wellness_goal')
    def validate_wellness_goal(cls, v):
        allowed_goals = {
            'reduce_stress',
            'improve_sleep',
            'boost_mood',
            'relaxation',
            'general_wellness'
        }
        if v not in allowed_goals:
            raise ValueError(f"wellness_goal must be one of {allowed_goals}")
        return v

class SignupAssessment(BaseModel):
    feeling: Union[int, str]
    wellness_goal: str
    exercise_preference: str
    peak_time: str

    @validator('feeling')
    def validate_feeling(cls, v):
        if isinstance(v, str):
            feeling_map = {
                'very_bad': 2,
                'bad': 4,
                'neutral': 6,
                'good': 8,
                'very_good': 10
            }
            return feeling_map.get(v.lower(), 6)
        return v

class AssessmentResponse(BaseModel):
    message: str
    exercises: List[dict]

class ChatMessage(BaseModel):
    message: str
    user_id: str = None  # Will be set by backend

class ChatResponse(BaseModel):
    response: str

@router.post("/assessment/login", response_model=AssessmentResponse)
async def submit_login_assessment(
    assessment: LoginAssessment,
    current_user: UserInDB = Depends(get_current_active_user)
):
    """Submit login assessment and get personalized exercises."""
    try:
        # Set user_id and timestamp
        assessment.user_id = current_user.id
        assessment.timestamp = datetime.utcnow()

        # TODO: Implement exercise recommendation logic
        exercises = [
            {
                "name": "Deep Breathing",
                "description": "A simple breathing exercise to reduce stress",
                "duration": 5,
                "type": "breathing",
                "difficulty": "beginner",
                "benefits": ["stress reduction", "relaxation"]
            }
        ]
        
        return AssessmentResponse(
            message="Hey sweetheart! Thanks for checking in. I've prepared some personalized exercises just for you!",
            exercises=exercises
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/assessment/signup", response_model=AssessmentResponse)
async def submit_signup_assessment(
    assessment: SignupAssessment,
    current_user: UserInDB = Depends(get_current_active_user)
):
    """Submit signup assessment and get personalized exercises."""
    try:
        # TODO: Implement exercise recommendation logic
        exercises = [
            {
                "name": "Deep Breathing",
                "description": "A simple breathing exercise to reduce stress",
                "duration": "5 minutes"
            }
        ]
        
        return AssessmentResponse(
            message="Assessment completed successfully",
            exercises=exercises
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/chat", response_model=ChatResponse)
async def chat(
    message: ChatMessage,
    current_user: UserInDB = Depends(get_current_active_user)
):
    """Handle chat messages from users."""
    try:
        # Set user_id from current user
        message.user_id = current_user.id
        
        # TODO: Implement chat logic with GPT
        response = "I'm here to help you with your wellness journey. How can I assist you today?"
        
        return ChatResponse(response=response)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e)) 