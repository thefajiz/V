import os
from motor.motor_asyncio import AsyncIOMotorClient
from dotenv import load_dotenv
from typing import List, Dict, Any, Optional
from datetime import datetime, timezone, timedelta # Ensure datetime and timezone are imported directly
from bson import ObjectId # Import ObjectId
import uuid # Import uuid for session IDs
from pymongo import MongoClient, ASCENDING, DESCENDING # Using synchronous for now based on provided code
from pydantic import BaseModel, Field # Import Field for aliasing

from config import settings # Import settings
from models.chat import ChatMessage # Import ChatMessage model
from models.wellness import ExerciseTemplate, Resource, QuizResponse, WellnessCheckResponse # Import ExerciseTemplate, Resource, QuizResponse, WellnessCheckResponse
from models.admin import CriticalMessage # <-- Import CriticalMessage

load_dotenv() # Keep for OpenAI key loading elsewhere if needed, or remove if config handles all

# Use settings from config
client = AsyncIOMotorClient(settings.mongo_uri)
db = client[settings.database_name]
messages_collection = db[settings.messages_collection_name] # Rename variable
users_collection = db[settings.users_collection_name] # New collection for users
exercise_templates_collection = db["exercise_templates"] # Add new collection
resources_collection = db["resources"] # Add resources collection
instructions_collection = db[settings.instructions_collection_name] # <-- Added
critical_messages_collection = db[settings.critical_messages_collection_name] # <-- Added
# Add collections for tasks, user_exercises, reviews etc. as needed

# Add new collections
quiz_responses_collection = db["quiz_responses"]
wellness_checks_collection = db["wellness_checks"]
assessments_collection = db["assessments"]
exercises_collection = db["exercises"]

# --- Pydantic Models ---

class ExerciseTemplate(BaseModel):
    # Assuming basic fields, adjust as needed
    id: str = Field(alias="_id")
    name: str
    description: Optional[str] = None
    category: Optional[str] = None

# Define a model for the session summary data we expect
class SessionSummary(BaseModel):
    session_id: str = Field(..., alias="_id") # Alias _id to session_id
    first_message_content: Optional[str] = None # The content of the first message
    last_updated: datetime

    class Config:
        arbitrary_types_allowed = True # Allow datetime
        populate_by_name = True # Allow using alias _id

# --- User Authentication Functions ---

async def get_user_by_email(email_or_id: str) -> Optional[Dict[str, Any]]:
    """Retrieves a user document from MongoDB by email or ID."""
    # Try to find by email first
    user = await users_collection.find_one({"email": email_or_id})
    if not user:
        # If not found by email, try to find by ID
        try:
            user = await users_collection.find_one({"_id": ObjectId(email_or_id)})
        except:
            # If the ID is not a valid ObjectId, try as string
            user = await users_collection.find_one({"_id": email_or_id})
    
    if user:
        user["_id"] = str(user["_id"]) # Convert ObjectId to string for Pydantic
    return user

async def create_user(user_data: Dict[str, Any]) -> Dict[str, Any]:
    """Inserts a new user document into MongoDB."""
    # Check if user already exists
    existing_user = await get_user_by_email(user_data['email'])
    if existing_user:
        raise ValueError("Email already registered") # Or use a custom exception

    result = await users_collection.insert_one(user_data)
    new_user = await users_collection.find_one({"_id": result.inserted_id})
    if new_user:
        new_user["_id"] = str(new_user["_id"]) # Convert ObjectId
    return new_user

# --- Chat Message Functions ---

async def save_message(user_id: str, session_id: str, role: str, content: str):
    """Saves a message to the MongoDB messages collection, linked to a session."""
    try:
        message = {
            "user_id": user_id,
            "session_id": session_id, # Added session_id
            "role": role,
            "content": content,
            "timestamp": datetime.now(timezone.utc)
        }
        await messages_collection.insert_one(message)
        # Optional: Update a sessions collection with last_updated timestamp
    except Exception as e:
        print(f"Error saving message to MongoDB: {e}")
        # Handle error appropriately

async def get_history_by_session(user_id: str, session_id: str) -> List[Dict[str, Any]]:
    """Retrieves chat history for a specific session and user."""
    try:
        history_cursor = messages_collection.find(
            {"user_id": user_id, "session_id": session_id}
        ).sort("timestamp", ASCENDING)
        history_docs = await history_cursor.to_list(length=None)
        # Return simple dicts for now to pass to LLM formatting function
        formatted_history = [
            {"role": msg["role"], "content": msg["content"]}
            for msg in history_docs
        ]
        return formatted_history
    except Exception as e:
        print(f"Error retrieving history for session {session_id}: {e}")
        return []

async def get_session_summaries(user_id: str) -> List[SessionSummary]:
    """Retrieves session summaries for a user, including the first message content."""
    print(f"Fetching session summaries for user: {user_id}")
    # Using UTC for consistency
    seven_days_ago = datetime.now(timezone.utc) - timedelta(days=7)
    pipeline = [
        {
            "$match": {
                "user_id": user_id,
                "session_id": {"$ne": None, "$exists": True},
                "timestamp": {"$gte": seven_days_ago}
            }
        },
        {
            "$sort": {"timestamp": ASCENDING} # Sort by time to get the first message correctly
        },
        {
            "$group": {
                "_id": "$session_id", # Group by session_id
                "first_message_content": {"$first": "$content"}, # Get the content of the first message in the group
                "last_updated": {"$last": "$timestamp"} # Get the timestamp of the last message
            }
        },
        {
            "$sort": {"last_updated": DESCENDING} # Sort sessions by most recent
        }
    ]
    try:
        summaries_cursor = messages_collection.aggregate(pipeline)
        summaries_list = await summaries_cursor.to_list(length=None)
        print(f"Raw summaries from DB: {summaries_list}")

        # Validate with Pydantic model
        validated_summaries = []
        for summary_doc in summaries_list:
            try:
                # Handle potential missing _id if aggregation fails unexpectedly
                if "_id" in summary_doc and summary_doc["_id"]:
                    # Explicitly map fields if needed due to alias complexity
                    validated_summaries.append(SessionSummary(
                         _id=str(summary_doc["_id"]), # Convert ObjectId if not already string
                         first_message_content=summary_doc.get("first_message_content"),
                         last_updated=summary_doc.get("last_updated")
                    ))
                else:
                    print(f"Skipping summary doc due to missing/null _id: {summary_doc}")
            except Exception as pydantic_error:
                 # Use .get to avoid KeyError if _id is missing
                 print(f"Pydantic validation error for session summary {summary_doc.get('_id', '?')}: {pydantic_error}")

        print(f"Validated summaries count: {len(validated_summaries)}")
        return validated_summaries
    except Exception as e:
        print(f"Error fetching session summaries: {e}")
        return []

# --- Wellness Data Functions ---

async def get_all_exercise_templates() -> List[Dict[str, Any]]: # Changed return to Dict temporarily to avoid Pydantic error check
    """Retrieves all exercise templates, converting ID."""
    try:
        templates_cursor = exercise_templates_collection.find()
        templates_docs = await templates_cursor.to_list(length=None)
        # Convert ObjectId before returning
        for doc in templates_docs:
            doc["_id"] = str(doc["_id"])
            # Removed Pydantic validation here from previous step, assuming it caused issues
        return templates_docs
    except Exception as e:
        print(f"Error retrieving exercise templates: {e}")
        return []

async def find_resources_by_keywords(keywords: List[str]) -> List[Dict[str, Any]]: # Using Dict return for now
    """Finds resources where the 'topic' array contains any of the keywords."""
    try:
        query = {"topic": {"$in": [f"(?i){key}" for key in keywords]}}
        resources_cursor = resources_collection.find(query)
        resource_docs = await resources_cursor.to_list(length=10) # Limit results
        for doc in resource_docs:
             doc["_id"] = str(doc["_id"])
        return resource_docs # Return raw dicts for now
    except Exception as e:
        print(f"Error finding resources by keywords {keywords}: {e}")
        return []

# --- Admin Functions ---

# System Instructions
INSTRUCTIONS_DOC_ID = "system_prompt" # Use a fixed ID for the single instructions doc

async def get_system_instructions() -> str:
    """Retrieves the current system instructions from a single document."""
    try:
        doc = await instructions_collection.find_one({"_id": INSTRUCTIONS_DOC_ID})
        return doc["instructions"] if doc and "instructions" in doc else ""
    except Exception as e:
        print(f"Error getting system instructions: {e}")
        return "" # Return empty string on error

async def update_system_instructions(instructions: str) -> bool:
    """Updates the system instructions document (upsert)."""
    try:
        result = await instructions_collection.update_one(
            {"_id": INSTRUCTIONS_DOC_ID},
            {"$set": {"instructions": instructions, "last_updated": datetime.now(timezone.utc)}},
            upsert=True
        )
        return result.acknowledged
    except Exception as e:
        print(f"Error updating system instructions: {e}")
        return False

# Critical Messages
async def save_critical_message(user_id: str, text: str):
    """Saves a message flagged as critical."""
    try:
        message = CriticalMessage(
            user_id=user_id,
            text=text
            # timestamp and id are handled by the model defaults
        )
        # Convert to dict, using aliases for DB storage (e.g., _id)
        await critical_messages_collection.insert_one(message.model_dump(by_alias=True))
        print(f"Saved critical message from user {user_id}")
    except Exception as e:
        print(f"Error saving critical message: {e}")

async def get_critical_messages(limit: int = 50) -> List[CriticalMessage]:
    """Retrieves the most recent critical messages."""
    try:
        cursor = critical_messages_collection.find().sort("timestamp", DESCENDING).limit(limit)
        messages_docs = await cursor.to_list(length=limit)

        # Validate with Pydantic model
        validated_messages = []
        for doc in messages_docs:
            try:
                # Convert _id back if needed, though model expects alias
                # doc['id'] = str(doc['_id']) # May not be needed if model_config works
                validated_messages.append(CriticalMessage.model_validate(doc))
            except Exception as pydantic_error:
                print(f"Pydantic validation error for critical message {doc.get('_id', '?')}: {pydantic_error}")

        return validated_messages
    except Exception as e:
        print(f"Error getting critical messages: {e}")
        return []

# Add new functions
async def save_quiz_response(quiz_response: QuizResponse) -> bool:
    """Saves a user's quiz responses."""
    try:
        result = await quiz_responses_collection.update_one(
            {"user_id": quiz_response.user_id},
            {"$set": quiz_response.model_dump()},
            upsert=True
        )
        return result.acknowledged
    except Exception as e:
        print(f"Error saving quiz response: {e}")
        return False

async def get_quiz_response(user_id: str) -> Optional[QuizResponse]:
    """Retrieves a user's quiz responses."""
    try:
        doc = await quiz_responses_collection.find_one({"user_id": user_id})
        return QuizResponse(**doc) if doc else None
    except Exception as e:
        print(f"Error getting quiz response: {e}")
        return None

async def save_wellness_check(wellness_check: WellnessCheckResponse) -> bool:
    """Saves a user's wellness check responses."""
    try:
        result = await wellness_checks_collection.insert_one(wellness_check.model_dump())
        return result.acknowledged
    except Exception as e:
        print(f"Error saving wellness check: {e}")
        return False

async def get_latest_wellness_check(user_id: str) -> Optional[WellnessCheckResponse]:
    """Retrieves a user's most recent wellness check."""
    try:
        doc = await wellness_checks_collection.find_one(
            {"user_id": user_id},
            sort=[("created_at", -1)]
        )
        return WellnessCheckResponse(**doc) if doc else None
    except Exception as e:
        print(f"Error getting wellness check: {e}")
        return None

# Add these functions after existing functions

async def save_assessment(assessment_data: dict) -> bool:
    """Saves a user's assessment (login or signup) to MongoDB."""
    try:
        await assessments_collection.insert_one(assessment_data)
        return True
    except Exception as e:
        print(f"Error saving assessment: {e}")
        return False

async def get_latest_assessment(user_id: str) -> dict:
    """Gets the user's most recent assessment."""
    try:
        assessment = await assessments_collection.find_one(
            {"user_id": user_id},
            sort=[("timestamp", DESCENDING)]
        )
        return assessment
    except Exception as e:
        print(f"Error getting latest assessment: {e}")
        return None

async def get_exercise_suggestions(assessment_data: dict) -> List[dict]:
    """Gets personalized exercise suggestions based on assessment answers."""
    try:
        # Example logic to match exercises based on assessment
        query = {}
        
        # Add conditions based on assessment answers
        if "wellness_goal" in assessment_data:
            if assessment_data["wellness_goal"] == "reduce_stress":
                query["category"] = {"$in": ["Mindfulness", "Relaxation"]}
            elif assessment_data["wellness_goal"] == "improve_focus":
                query["category"] = {"$in": ["Focus", "Meditation"]}
            elif assessment_data["wellness_goal"] == "sleep_better":
                query["category"] = {"$in": ["Sleep", "Relaxation"]}

        if "exercise_preference" in assessment_data:
            if assessment_data["exercise_preference"] != "none":
                query["category"] = assessment_data["exercise_preference"].capitalize()

        # Get matching exercises
        cursor = exercises_collection.find(query).limit(3)
        exercises = await cursor.to_list(length=None)
        
        # Format suggestions with reasons
        suggestions = []
        for exercise in exercises:
            suggestion = {
                "title": exercise["title"],
                "category": exercise["category"],
                "reason": f"This exercise aligns with your {assessment_data.get('wellness_goal', 'goals')} "
                         f"and preferred activity type."
            }
            suggestions.append(suggestion)
        
        return suggestions
    except Exception as e:
        print(f"Error getting exercise suggestions: {e}")
        return []

# TODO: Add functions for daily plan tasks/exercises, reviews etc. 