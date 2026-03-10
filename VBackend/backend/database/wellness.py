from typing import List, Optional
from datetime import datetime
from models.wellness import (
    LoginAssessment,
    SignupAssessment,
    Exercise,
    ExerciseSuggestion,
    Feeling,
    WellnessGoal,
    StressManagement,
    PeakTime,
    ExercisePreference,
    MindfulnessPreference
)
from database.mongo import db
from bson import ObjectId

async def save_login_assessment(assessment: LoginAssessment) -> bool:
    try:
        result = await db.login_assessments.insert_one(assessment.dict())
        return bool(result.inserted_id)
    except Exception as e:
        print(f"Error saving login assessment: {e}")
        return False

async def save_signup_assessment(assessment: SignupAssessment) -> bool:
    try:
        result = await db.signup_assessments.insert_one(assessment.dict())
        return bool(result.inserted_id)
    except Exception as e:
        print(f"Error saving signup assessment: {e}")
        return False

async def get_latest_login_assessment(user_id: str) -> Optional[LoginAssessment]:
    try:
        result = await db.login_assessments.find_one(
            {"user_id": user_id},
            sort=[("timestamp", -1)]
        )
        return LoginAssessment(**result) if result else None
    except Exception as e:
        print(f"Error getting latest login assessment: {e}")
        return None

async def get_signup_assessment(user_id: str) -> Optional[SignupAssessment]:
    try:
        result = await db.signup_assessments.find_one({"user_id": user_id})
        return SignupAssessment(**result) if result else None
    except Exception as e:
        print(f"Error getting signup assessment: {e}")
        return None

async def save_exercise_suggestion(suggestion: ExerciseSuggestion) -> bool:
    try:
        result = await db.exercise_suggestions.insert_one(suggestion.dict())
        return bool(result.inserted_id)
    except Exception as e:
        print(f"Error saving exercise suggestion: {e}")
        return False

async def get_exercise_suggestions(user_id: str) -> List[Exercise]:
    try:
        result = await db.exercise_suggestions.find_one(
            {"user_id": user_id},
            sort=[("timestamp", -1)]
        )
        return result["exercises"] if result else []
    except Exception as e:
        print(f"Error getting exercise suggestions: {e}")
        return []

def get_suggested_exercises(
    feeling: Feeling,
    wellness_goal: WellnessGoal,
    exercise_preference: ExercisePreference,
    peak_time: PeakTime
) -> List[Exercise]:
    # This is a simplified version - you might want to implement more sophisticated logic
    exercises = []
    
    if feeling in [Feeling.BAD, Feeling.VERY_BAD]:
        exercises.append(Exercise(
            name="Gentle Movement",
            description="A gentle movement session to help improve your mood",
            duration=15,
            type="wellness",
            difficulty="easy",
            benefits=["mood improvement", "stress reduction"]
        ))
    
    if wellness_goal == WellnessGoal.REDUCE_STRESS:
        exercises.append(Exercise(
            name="Deep Breathing",
            description="A guided deep breathing exercise for stress relief",
            duration=10,
            type="breathing",
            difficulty="easy",
            benefits=["stress reduction", "anxiety relief"]
        ))
    
    if exercise_preference == ExercisePreference.YOGA:
        exercises.append(Exercise(
            name="Morning Yoga Flow",
            description="A gentle yoga flow to energize your body and mind",
            duration=20,
            type="yoga",
            difficulty="moderate",
            benefits=["flexibility", "stress reduction", "energy boost"]
        ))
    
    return exercises 