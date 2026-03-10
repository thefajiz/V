from datetime import timedelta, datetime, timezone, date
import uuid # Import uuid
from fastapi import FastAPI, HTTPException, Depends, status, Response, APIRouter # <-- Import APIRouter
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordRequestForm # Use for login form
from pydantic import BaseModel
from typing import List, Optional # Ensure List and Optional are imported

from models.chat import ( # Updated imports
    ChatRequest, ChatResponse, HistoryResponse,
    UserResponse, UserCreate, Token, UserInDB, LoginRequest,
    SessionListResponse # Added SessionListResponse
)
# --- Import Admin Models ---
from models.admin import (
    AdminLoginRequest, InstructionsResponse, InstructionsUpdateRequest,
    CriticalMessageListResponse, AdminTokenData
)
from models.wellness import (
    DailyPlanTaskResponse, TaskCreate, Task,
    DailyPlanExerciseResponse, ExerciseCreate, Exercise,
    ExerciseListResponse, ReviewListResponse, UsageStats, FeatureStats, ExerciseTemplate, # Added models
    NotificationListResponse, QuizResponse, QuizQuestion, WellnessCheckResponse, WellnessCheckQuestion, # Added new models
    AssessmentResponse, LoginAssessment, SignupAssessment,
    ExerciseSuggestion, Feeling, WellnessGoal
)
from database.mongo import (
    save_message, create_user, get_user_by_email,
    get_history_by_session, get_session_summaries, get_all_exercise_templates,
    find_resources_by_keywords, SessionSummary, db,
    # --- Import Admin DB functions ---
    get_system_instructions, update_system_instructions,
    save_critical_message, get_critical_messages,
    save_quiz_response, save_wellness_check,
    save_assessment, get_exercise_suggestions
)
from database.wellness import (
    save_login_assessment,
    save_signup_assessment,
    get_latest_login_assessment,
    get_signup_assessment,
    get_suggested_exercises,
    save_exercise_suggestion
)
from utils.gpt import get_gpt_response
from utils.rag_service import search_knowledge_base # Import to trigger loading RAG service
from auth import ( # Import auth functions
    create_access_token, get_current_active_user,
    verify_password, get_password_hash,
    # --- Import Admin Auth functions ---
    verify_admin_password, create_admin_access_token, get_current_admin,
    get_current_user
)
from config import settings # Import settings

app = FastAPI(
    title="V - AI Mental Health Support Chatbot Backend",
    description="API for the V chatbot, handling chat interactions, history, and user authentication.",
    version="1.0.0",
    root_path="/api"  # Add global prefix
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Authentication Endpoints (User) ---
auth_router = APIRouter(prefix="/auth", tags=["Authentication"])

@auth_router.post("/register", response_model=UserResponse)
async def auth_register_user(user: UserCreate):
    """Registers a new user and initiates their mental health assessment quiz."""
    db_user = await get_user_by_email(user.email)
    if db_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    hashed_password = get_password_hash(user.password)
    user_data = user.model_dump(exclude={"password"})
    user_data["hashed_password"] = hashed_password
    try:
        created_user = await create_user(user_data)
        
        # Initialize quiz for the new user
        quiz_questions = [
            QuizQuestion(
                question_id="q1",
                question_text="How would you rate your overall mental well-being on a scale of 1-10?",
                timestamp=datetime.now(timezone.utc)
            ),
            QuizQuestion(
                question_id="q2",
                question_text="What are your main sources of stress or anxiety?",
                timestamp=datetime.now(timezone.utc)
            ),
            QuizQuestion(
                question_id="q3",
                question_text="How do you typically cope with difficult emotions?",
                timestamp=datetime.now(timezone.utc)
            ),
            QuizQuestion(
                question_id="q4",
                question_text="What are your main goals for using this mental health support service?",
                timestamp=datetime.now(timezone.utc)
            ),
            QuizQuestion(
                question_id="q5",
                question_text="What kind of support would be most helpful for you?",
                timestamp=datetime.now(timezone.utc)
            )
        ]
        
        quiz_response = QuizResponse(
            user_id=created_user['_id'],
            questions=quiz_questions,
            completed=False,
            created_at=datetime.now(timezone.utc),
            updated_at=datetime.now(timezone.utc)
        )
        
        await save_quiz_response(quiz_response)
        
        return UserResponse(
            user_id=created_user['_id'],
            email=created_user['email'],
            full_name=created_user.get('full_name')
        )
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    except Exception as e:
        print(f"Error during signup: {e}")
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Could not create user")


@auth_router.post("/login", response_model=Token)
async def auth_login_for_access_token(form_data: OAuth2PasswordRequestForm = Depends()):
    """Logs in a user and initiates a wellness check."""
    print(f"Attempting login for email: {form_data.username}")
    user_dict = await get_user_by_email(form_data.username) # username is email here
    print(f"User found: {user_dict is not None}")
    
    if not user_dict:
        print("No user found with that email")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    print(f"Verifying password for user: {user_dict['email']}")
    if not verify_password(form_data.password, user_dict["hashed_password"]):
        print("Password verification failed")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    print("Password verified successfully")
    
    # Initialize wellness check for the user
    wellness_questions = [
        WellnessCheckQuestion(
            question_id="w1",
            question_text="How are you feeling today on a scale of 1-10?",
            timestamp=datetime.now(timezone.utc)
        ),
        WellnessCheckQuestion(
            question_id="w2",
            question_text="What's on your mind today?",
            timestamp=datetime.now(timezone.utc)
        )
    ]
    
    wellness_check = WellnessCheckResponse(
        user_id=user_dict["_id"],  # Use the string ID directly
        questions=wellness_questions,
        completed=False,
        created_at=datetime.now(timezone.utc),
        updated_at=datetime.now(timezone.utc)
    )
    
    await save_wellness_check(wellness_check)
    
    access_token_expires = timedelta(minutes=settings.access_token_expire_minutes)
    access_token = create_access_token(
        data={"sub": user_dict["email"], "user_id": user_dict["_id"]},  # Use the string ID directly
        expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer"}

app.include_router(auth_router)

# --- User Profile Endpoint ---
user_router = APIRouter(prefix="/users", tags=["Users"])

@user_router.get("/me", response_model=UserResponse)
async def users_read_me(current_user: dict = Depends(get_current_user)):
    return UserResponse(
        user_id=current_user.get("user_id") or current_user.get("_id"),
        email=current_user.get("sub") or current_user.get("email"),
        full_name=current_user.get("full_name")
    )

app.include_router(user_router)

# --- Chat and History Endpoints ---
chat_router = APIRouter(tags=["Chat & History"])

# Define keywords that might trigger a resource lookup
RESOURCE_KEYWORDS = ["depression", "anxiety", "stress", "help", "support", "crisis", "adhd", "add", "sad", "down"]

@chat_router.post("/chat")
async def chat_post_message(request: ChatRequest, current_user: dict = Depends(get_current_user)):
    """Handles chat messages, gets AI response, and potentially appends relevant resources."""
    user_id = current_user.get("user_id") or current_user.get("_id")
    if request.user_id != user_id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="User ID mismatch.")

    session_id = request.session_id or str(uuid.uuid4())
    user_message = request.message
    user_message_lower = user_message.lower()

    try:
        # --- Critical Message Detection --- #
        critical_detected = False
        for keyword in settings.critical_keywords:
            if keyword in user_message_lower:
                critical_detected = True
                break
        if critical_detected:
            await save_critical_message(user_id, user_message)
            print(f"!!! Critical message detected and saved for user {user_id} !!!")

        # 1. Save user message
        await save_message(user_id, session_id, "user", user_message)

        # 2. Get history
        history = await get_history_by_session(user_id, session_id)

        # 3. Get AI response (now synchronous)
        ai_response = get_gpt_response(user_id, user_message, history)

        # 4. Save AI response with avatar tag
        avatar_tagged_response = f"[FatoomAvatar] {ai_response}"
        await save_message(user_id, session_id, "assistant", avatar_tagged_response)

        # 5. Return response
        return {
            "reply": avatar_tagged_response,
            "session_id": session_id,
            "is_critical": critical_detected
        }

    except Exception as e:
        print(f"Error in chat endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error processing chat message"
        )

@chat_router.get("/history/sessions", response_model=List[SessionSummary])
async def chat_list_sessions(current_user: dict = Depends(get_current_user)):
    """Lists all chat session summaries (with first message) for the current user."""
    try:
        user_id = current_user.get("user_id") or current_user.get("_id")
        sessions = await get_session_summaries(user_id)
        return sessions
    except Exception as e:
        print(f"Error listing sessions for user {user_id}: {e}")
        raise HTTPException(status_code=500, detail="Failed to retrieve chat sessions")

@chat_router.get("/history/messages/{session_id}", response_model=HistoryResponse)
async def chat_get_session_messages(session_id: str, current_user: dict = Depends(get_current_user)):
    """Retrieves messages for a specific chat session."""
    try:
        user_id = current_user.get("user_id") or current_user.get("_id")
        history = await get_history_by_session(user_id, session_id)
        return HistoryResponse(history=history)
    except Exception as e:
        print(f"Error retrieving messages for session {session_id}, user {user_id}: {e}")
        raise HTTPException(status_code=500, detail="Failed to retrieve chat messages")

app.include_router(chat_router)

# --- Admin Endpoints ---
admin_router = APIRouter(prefix="/admin", tags=["Admin"])

@admin_router.post("/login", response_model=Token)
async def admin_login_for_access_token(login_data: AdminLoginRequest):
    """Logs in an admin user and returns an access token."""
    import os
    print("Loaded ADMIN_PASSWORD_HASH:", os.getenv("ADMIN_PASSWORD_HASH"))
    print("Password from request:", login_data.password)
    if not verify_admin_password(login_data.password):
        print("Password verification failed!")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    print("Password verified successfully!")
    access_token_expires = timedelta(minutes=settings.admin_access_token_expire_minutes)
    access_token = create_admin_access_token(
        data={"sub": "admin", "is_admin": True},
        expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer"}

@admin_router.get("/instructions", response_model=InstructionsResponse)
async def admin_read_instructions(admin_user: dict = Depends(get_current_admin)):
    """Gets the current system instructions (Admin only)."""
    instructions = await get_system_instructions()
    return InstructionsResponse(instructions=instructions)

@admin_router.put("/instructions", status_code=status.HTTP_204_NO_CONTENT)
async def admin_write_instructions(request: InstructionsUpdateRequest, admin_user: dict = Depends(get_current_admin)):
    """Updates the system instructions (Admin only)."""
    success = await update_system_instructions(request.instructions)
    if not success:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Failed to update instructions")
    return Response(status_code=status.HTTP_204_NO_CONTENT)

@admin_router.get("/critical", response_model=CriticalMessageListResponse)
async def admin_read_critical_messages(admin_user: dict = Depends(get_current_admin)):
    """Gets recent critical messages (Admin only)."""
    messages = await get_critical_messages(limit=100)
    return CriticalMessageListResponse(messages=messages)

app.include_router(admin_router)


# --- Wellness Endpoints ---
wellness_router = APIRouter(tags=["Wellness"])

# --- Daily Plan --- #
@wellness_router.get("/daily-plan/tasks", response_model=DailyPlanTaskResponse)
async def wellness_get_daily_tasks(current_user: dict = Depends(get_current_user)):
    """Returns tasks for the current user's daily plan."""
    try:
        user_id = current_user.get("user_id") or current_user.get("_id")
        today = date.today().isoformat()  # Convert to ISO format string
        tasks = await tasks_collection.find({
            "user_id": user_id,  # MongoDB uses _id as the primary key
            "date": today
        }).to_list(length=None)
        return DailyPlanTaskResponse(tasks=[Task(**task) for task in tasks])
    except Exception as e:
        print(f"Error getting tasks: {e}")
        raise HTTPException(status_code=500, detail="Error retrieving tasks")

@wellness_router.post("/daily-plan/tasks", response_model=Task)
async def wellness_add_daily_task(task_data: TaskCreate, current_user: dict = Depends(get_current_user)):
    """Adds a task to the current user's daily plan."""
    try:
        user_id = current_user.get("user_id") or current_user.get("_id")
        new_task = {
            "_id": str(uuid.uuid4()),
            "user_id": user_id,  # MongoDB uses _id as the primary key
            "date": date.today().isoformat(),  # Convert to ISO format string
            "name": task_data.name,
            "time": task_data.time,
            "completed": False
        }
        result = await tasks_collection.insert_one(new_task)
        if result.inserted_id:
            return Task(**new_task)
        raise HTTPException(status_code=500, detail="Failed to create task")
    except Exception as e:
        print(f"Error creating task: {e}")
        raise HTTPException(status_code=500, detail="Error creating task")

@wellness_router.get("/daily-plan/exercises", response_model=DailyPlanExerciseResponse)
async def wellness_get_daily_exercises(current_user: dict = Depends(get_current_user)):
    """Returns exercises for the current user's daily plan."""
    try:
        user_id = current_user.get("user_id") or current_user.get("_id")
        today = date.today().isoformat()  # Convert to ISO format string
        exercises = await exercises_collection.find({
            "user_id": user_id,  # MongoDB uses _id as the primary key
            "date": today
        }).to_list(length=None)
        return DailyPlanExerciseResponse(exercises=[Exercise(**exercise) for exercise in exercises])
    except Exception as e:
        print(f"Error getting exercises: {e}")
        raise HTTPException(status_code=500, detail="Error retrieving exercises")

# TODO: Add POST endpoint for exercises if needed

# --- Exercises Page --- #
@wellness_router.get("/exercises", response_model=ExerciseListResponse)
async def wellness_get_all_exercises(current_user: UserInDB = Depends(get_current_active_user)):
    """Returns a list of all available exercises from the database."""
    try:
        templates = await get_all_exercise_templates()
        return ExerciseListResponse(exercises=templates)
    except Exception as e:
        print(f"Error in /exercises endpoint: {e}")
        raise HTTPException(status_code=500, detail="Failed to retrieve exercises")

# --- Reviews Page --- #
@wellness_router.get("/reviews", response_model=ReviewListResponse)
async def wellness_get_reviews(current_user: UserInDB = Depends(get_current_active_user)):
    """Placeholder: Returns past reviews for the current user (currently empty)."""
    # TODO: Implement database logic to fetch reviews for the user
    return ReviewListResponse(reviews=[])

# TODO: Add POST endpoint for submitting reviews

# --- Stats Page --- #
@wellness_router.get("/stats/chat-usage", response_model=UsageStats)
async def wellness_get_chat_stats(current_user: UserInDB = Depends(get_current_active_user)):
    """Placeholder: Returns chat usage statistics for the user (currently default)."""
    # TODO: Implement logic to calculate chat stats from messages collection
    return UsageStats()

@wellness_router.get("/stats/feature-usage", response_model=FeatureStats)
async def wellness_get_feature_stats(current_user: UserInDB = Depends(get_current_active_user)):
    """Placeholder: Returns feature usage statistics for the user (currently default)."""
    # TODO: Implement logic to calculate feature stats
    return FeatureStats()

# --- Notifications Page --- #
@wellness_router.get("/notifications", response_model=NotificationListResponse)
async def wellness_get_notifications(current_user: UserInDB = Depends(get_current_active_user)):
    """Placeholder: Returns notifications for the current user (currently empty)."""
    # TODO: Implement database logic to fetch notifications for the user
    return NotificationListResponse(notifications=[])

@wellness_router.post("/notifications/mark-read", status_code=status.HTTP_204_NO_CONTENT) # POST is common for actions
async def wellness_mark_all_notifications_read(current_user: UserInDB = Depends(get_current_active_user)):
    """Placeholder: Marks all notifications as read for the current user."""
    # TODO: Implement database logic to update notification status
    print(f"Placeholder: Mark all notifications read for user {current_user.id}")
    return Response(status_code=status.HTTP_204_NO_CONTENT)

@wellness_router.delete("/notifications", status_code=status.HTTP_204_NO_CONTENT) # DELETE for clearing
async def wellness_clear_all_notifications(current_user: UserInDB = Depends(get_current_active_user)):
    """Placeholder: Deletes all notifications for the current user."""
    # TODO: Implement database logic to delete notifications
    print(f"Placeholder: Clear all notifications for user {current_user.id}")
    return Response(status_code=status.HTTP_204_NO_CONTENT)

@wellness_router.post("/assessment/login", response_model=AssessmentResponse)
async def wellness_submit_login_assessment(
    assessment: dict,  # Accept as dict for flexible parsing
    current_user: dict = Depends(get_current_user)
):
    user_id = current_user.get("user_id") or current_user.get("_id")
    assessment["user_id"] = user_id

    # Patch: Accept both string and numeric for 'feeling'
    feeling_value = assessment.get("feeling")
    feeling_map = {
        1: "very_bad", 2: "very_bad", 3: "bad", 4: "bad", 5: "neutral", 6: "neutral", 7: "good", 8: "good", 9: "very_good", 10: "very_good",
        "awful": "very_bad", "bad": "bad", "okay": "neutral", "neutral": "neutral", "good": "good", "great": "very_good", "very_good": "very_good", "very_bad": "very_bad"
    }
    # Try to map numeric or string to Feeling enum
    if isinstance(feeling_value, int):
        mapped_feeling = feeling_map.get(feeling_value, "neutral")
    elif isinstance(feeling_value, str):
        mapped_feeling = feeling_map.get(feeling_value.lower(), feeling_value.lower())
    else:
        mapped_feeling = "neutral"
    try:
        assessment["feeling"] = Feeling(mapped_feeling)
    except Exception:
        assessment["feeling"] = Feeling.neutral

    # Patch: Accept common string mismatches for wellness_goal
    goal_value = assessment.get("wellness_goal")
    goal_map = {
        "reduce_stress": "reduce_stress",
        "improve_sleep": "improve_sleep",
        "boost_mood": "boost_mood",
        "increase_energy": "increase_energy",
        "better_focus": "better_focus",
        # Accept common variants
        "sleep_better": "improve_sleep",
        "focus": "better_focus",
        "energy": "increase_energy",
        "mood": "boost_mood",
        "stress": "reduce_stress"
    }
    if isinstance(goal_value, str):
        mapped_goal = goal_map.get(goal_value.lower(), "improve_sleep")
    else:
        mapped_goal = "improve_sleep"
    try:
        assessment["wellness_goal"] = WellnessGoal(mapped_goal)
    except Exception:
        assessment["wellness_goal"] = WellnessGoal.improve_sleep

    # Now create LoginAssessment model
    try:
        login_assessment = LoginAssessment(**assessment)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Invalid assessment data: {e}")

    if await save_login_assessment(login_assessment):
        signup = await get_signup_assessment(user_id)
        exercises = get_suggested_exercises(
            login_assessment.feeling,
            login_assessment.wellness_goal,
            getattr(signup, "exercise_preference", None),
            getattr(signup, "peak_time", None)
        ) if signup else []
        suggestion = ExerciseSuggestion(
            user_id=user_id,
            exercises=exercises
        )
        await save_exercise_suggestion(suggestion)
        return {
            "message": f"Hey sweetheart! Thanks for checking in. I've prepared some personalized exercises just for you!",
            "exercises": exercises
        }
    raise HTTPException(status_code=500, detail="Failed to save assessment")

@wellness_router.post("/assessment/signup", response_model=AssessmentResponse)
async def wellness_submit_signup_assessment(
    assessment: SignupAssessment,
    current_user: dict = Depends(get_current_user)
):
    user_id = current_user.get("user_id") or current_user.get("_id")
    assessment.user_id = user_id
    if await save_signup_assessment(assessment):
        return {
            "message": f"Thank you for sharing, friend! I'll use this information to provide personalized support just for you!"
        }
    raise HTTPException(status_code=500, message="Failed to save assessment")

@wellness_router.get("/assessment/login/latest")
async def wellness_get_latest_assessment(current_user: dict = Depends(get_current_user)):
    user_id = current_user.get("user_id") or current_user.get("_id")
    assessment = await get_latest_login_assessment(user_id)
    if assessment:
        return assessment
    raise HTTPException(status_code=404, message="No assessment found")

@wellness_router.get("/assessment/signup")
async def wellness_get_user_signup_assessment(current_user: dict = Depends(get_current_user)):
    user_id = current_user.get("user_id") or current_user.get("_id")
    assessment = await get_signup_assessment(user_id)
    if assessment:
        return assessment
    raise HTTPException(status_code=404, message="No assessment found")

@wellness_router.get("/exercises/suggestions")
async def wellness_get_user_exercise_suggestions(current_user: dict = Depends(get_current_user)):
    latest_assessment = await get_latest_login_assessment(current_user["id"])
    signup_assessment = await get_signup_assessment(current_user["id"])
    
    if not latest_assessment or not signup_assessment:
        raise HTTPException(status_code=404, message="Please complete your assessments first")
    
    exercises = get_suggested_exercises(
        latest_assessment.feeling,
        latest_assessment.wellness_goal,
        signup_assessment.exercise_preference,
        signup_assessment.peak_time
    )
    
    return {
        "message": "Here are some exercises I think you'll love, champ!",
        "exercises": exercises
    }

# --- Root Endpoint ---
@app.get("/")
async def root_read_root():
    return {"message": "Welcome to the V Chatbot API"}

# Initialize collections if they don't exist
tasks_collection = db["tasks"]
exercises_collection = db["exercises"]

# Include all routers
app.include_router(auth_router)
app.include_router(user_router)
app.include_router(chat_router)
app.include_router(admin_router)
app.include_router(wellness_router)

# To run the app (from the backend directory):
# uvicorn main:app --reload
# or: py -m uvicorn main:app --reload 