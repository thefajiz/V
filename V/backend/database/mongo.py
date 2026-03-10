from typing import List, Dict, Any, Optional
from datetime import datetime, timedelta
from pymongo import MongoClient, ASCENDING, DESCENDING
from bson import ObjectId # Import ObjectId
from pydantic import BaseModel, Field # Import Field for aliasing
import os
from dotenv import load_dotenv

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


# --- Database Connection ---
load_dotenv()
MONGO_DETAILS = os.getenv("MONGO_DETAILS")

if not MONGO_DETAILS:
    raise ValueError("MONGO_DETAILS environment variable not set.")

try:
    client = MongoClient(MONGO_DETAILS)
    db = client.v_database # Use your actual database name
    users_collection = db.users
    chat_messages_collection = db.chat_messages
    daily_plan_collection = db.daily_plan
    exercise_templates_collection = db.exercise_templates
    reviews_collection = db.reviews
    resources_collection = db.resources
    feedback_collection = db.feedback
    # Verify connection
    client.admin.command('ping')
    print("Successfully connected to MongoDB!")
except Exception as e:
    print(f"Error connecting to MongoDB: {e}")
    # Depending on your app structure, you might exit or raise the error
    raise

# --- Database Functions ---

# (Keep existing functions like get_all_exercise_templates, get_user_by_id, etc.)
async def get_all_exercise_templates() -> List[Dict[str, Any]]:
    """Retrieves all exercise templates, converting ID."""
    try:
        templates_cursor = exercise_templates_collection.find()
        templates_docs = await templates_cursor.to_list(length=None)
        # Convert ObjectId before returning
        for doc in templates_docs:
            doc["_id"] = str(doc["_id"])
        return templates_docs
    except Exception as e:
        print(f"Error retrieving exercise templates: {e}")
        return []

# ... other functions ...

async def get_session_summaries(user_id: str) -> List[SessionSummary]:
    """Retrieves session summaries for a user, including the first message content."""
    print(f"Fetching session summaries for user: {user_id}")
    seven_days_ago = datetime.utcnow() - timedelta(days=7)
    pipeline = [
        {
            "$match": {
                "user_id": user_id,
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
        summaries_cursor = chat_messages_collection.aggregate(pipeline)
        summaries_list = await summaries_cursor.to_list(length=None)
        print(f"Raw summaries from DB: {summaries_list}")

        # Validate with Pydantic model
        validated_summaries = []
        for summary_doc in summaries_list:
            try:
                # Handle potential missing _id if aggregation fails unexpectedly
                if "_id" in summary_doc and summary_doc["_id"]:
                    validated_summaries.append(SessionSummary.model_validate(summary_doc))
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

# ... (rest of the database functions) ... 