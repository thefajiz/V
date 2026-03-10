from fastapi import FastAPI, Response, status, Depends
from models.user import UserInDB
from models.notification import NotificationListResponse
from security import get_current_active_user
from routers.wellness import router as wellness_router
from routers.chat import router as chat_router

app = FastAPI(
    title="V's API",
    description="API for V's wellness application",
    version="1.0.0"
)

# Include routers with /api prefix
app.include_router(wellness_router, prefix="/api")  # Add /api prefix
app.include_router(chat_router, prefix="/api")  # Add /api prefix

# --- Notifications Page --- #
@app.get("/api/notifications", response_model=NotificationListResponse)
async def get_notifications(current_user: UserInDB = Depends(get_current_active_user)):
    """Placeholder: Returns notifications for the current user (currently empty)."""
    # TODO: Implement database logic to fetch notifications for the user
    return NotificationListResponse(notifications=[])

@app.post("/api/notifications/mark-read", status_code=status.HTTP_204_NO_CONTENT)
async def mark_all_notifications_read(current_user: UserInDB = Depends(get_current_active_user)):
    """Placeholder: Marks all notifications as read for the current user."""
    # TODO: Implement database logic to update notification status
    print(f"Placeholder: Mark all notifications read for user {current_user.id}")
    return Response(status_code=status.HTTP_204_NO_CONTENT)

@app.delete("/api/notifications", status_code=status.HTTP_204_NO_CONTENT)
async def clear_all_notifications(current_user: UserInDB = Depends(get_current_active_user)):
    """Placeholder: Deletes all notifications for the current user."""
    # TODO: Implement database logic to delete notifications
    print(f"Placeholder: Clear all notifications for user {current_user.id}")
    return Response(status_code=status.HTTP_204_NO_CONTENT)

# --- Root Endpoint --- #
@app.get("/")
async def root():
    return {"message": "Welcome to V's API"} 