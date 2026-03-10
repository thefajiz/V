from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime, date
from enum import Enum

# --- Daily Plan Models ---

class TaskBase(BaseModel):
    name: str
    time: Optional[str] = None # Keep time as string for simplicity, or use datetime.time
    completed: Optional[bool] = False

class TaskCreate(TaskBase):
    pass

class Task(TaskBase):
    id: str = Field(alias="_id") # Assuming stored in DB eventually
    user_id: str
    date: str  # Changed from date to str to store ISO format date

class DailyPlanTaskResponse(BaseModel):
    tasks: List[Task] = []

class ExerciseBase(BaseModel):
    name: str
    duration_minutes: Optional[int] = None
    completed: Optional[bool] = False

class ExerciseCreate(ExerciseBase):
    pass

class Exercise(ExerciseBase):
    id: str = Field(alias="_id")
    user_id: str
    date: date

class DailyPlanExerciseResponse(BaseModel):
    exercises: List[Exercise] = []

# --- Exercise Template Model (for /exercises endpoint) ---
class ExerciseTemplate(BaseModel):
    id: str = Field(alias="_id")
    name: str
    description: Optional[str] = None
    category: Optional[str] = None # e.g., Mindfulness, Physical, Creative
    # Add other fields like estimated duration, difficulty etc.

class ExerciseListResponse(BaseModel):
    exercises: List[ExerciseTemplate] = [] # Use ExerciseTemplate now

# --- Reviews Models ---
class Review(BaseModel):
    id: str = Field(alias="_id")
    user_id: str
    date: date
    rating: Optional[int] = None
    notes: Optional[str] = None

class ReviewListResponse(BaseModel):
    reviews: List[Review] = []

# --- Stats Models ---
class UsageStats(BaseModel):
    total_chats: int = 0
    average_session_length: float = 0.0
    # Add more stats fields as needed

class FeatureStats(BaseModel):
    daily_plans_completed: int = 0
    exercises_logged: int = 0
    # Add more feature stats

# Note: No need for specific Response models for each stat type unless structure differs

# --- Mental Health Resource Model ---
class Resource(BaseModel):
    id: str = Field(alias="_id")
    topic: List[str] = [] # List of keywords/topics (e.g., ["depression", "sadness"])
    title: str
    description: Optional[str] = None
    url: Optional[str] = None
    helpline: Optional[str] = None # For phone numbers
    resource_type: str # e.g., "article", "website", "helpline", "organization"

# --- Notification Model ---
class Notification(BaseModel):
    id: str = Field(alias="_id")
    user_id: str
    timestamp: datetime
    message: str
    read: bool = False
    type: Optional[str] = None # e.g., 'reminder', 'achievement', 'message'

class NotificationListResponse(BaseModel):
    notifications: List[Notification] = [] 

class QuizQuestion(BaseModel):
    question_id: str
    question_text: str
    answer: Optional[str] = None
    timestamp: Optional[datetime] = None

    class Config:
        arbitrary_types_allowed = True

class QuizResponse(BaseModel):
    user_id: str
    questions: List[QuizQuestion]
    completed: bool
    created_at: datetime
    updated_at: datetime

    class Config:
        arbitrary_types_allowed = True

class WellnessCheckQuestion(BaseModel):
    question_id: str
    question_text: str
    answer: Optional[str] = None
    timestamp: Optional[datetime] = None

    class Config:
        arbitrary_types_allowed = True

class WellnessCheckResponse(BaseModel):
    user_id: str
    questions: List[WellnessCheckQuestion]
    completed: bool
    created_at: datetime
    updated_at: datetime

    class Config:
        arbitrary_types_allowed = True

class Feeling(str, Enum):
    VERY_GOOD = "very_good"
    GOOD = "good"
    NEUTRAL = "neutral"
    BAD = "bad"
    VERY_BAD = "very_bad"

class WellnessGoal(str, Enum):
    REDUCE_STRESS = "reduce_stress"
    IMPROVE_SLEEP = "improve_sleep"
    BOOST_MOOD = "boost_mood"
    INCREASE_ENERGY = "increase_energy"
    BETTER_FOCUS = "better_focus"

class StressManagement(str, Enum):
    MEDITATION = "meditation"
    EXERCISE = "exercise"
    BREATHING = "breathing"
    JOURNALING = "journaling"
    SOCIAL_SUPPORT = "social_support"

class PeakTime(str, Enum):
    MORNING = "morning"
    AFTERNOON = "afternoon"
    EVENING = "evening"
    NIGHT = "night"

class ExercisePreference(str, Enum):
    YOGA = "yoga"
    CARDIO = "cardio"
    STRENGTH = "strength"
    WALKING = "walking"
    DANCING = "dancing"

class MindfulnessPreference(str, Enum):
    GUIDED = "guided"
    UNGUIDED = "unguided"
    MUSIC = "music"
    NATURE_SOUNDS = "nature_sounds"
    SILENCE = "silence"

class LoginAssessment(BaseModel):
    user_id: str
    feeling: Feeling
    wellness_goal: WellnessGoal
    timestamp: datetime = datetime.now()

class SignupAssessment(BaseModel):
    user_id: str
    stress_management: StressManagement
    peak_time: PeakTime
    exercise_preference: ExercisePreference
    mindfulness_preference: MindfulnessPreference
    timestamp: datetime = datetime.now()

class Exercise(BaseModel):
    name: str
    description: str
    duration: int  # in minutes
    type: str
    difficulty: str
    benefits: List[str]

class ExerciseSuggestion(BaseModel):
    user_id: str
    exercises: List[Exercise]
    timestamp: datetime = datetime.now()

class AssessmentResponse(BaseModel):
    message: str
    exercises: Optional[List[Exercise]] = None 