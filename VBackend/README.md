# V - AI Mental Health Support Chatbot

## Overview

V (Fatoom) is a warm, human-like mental health support chatbot system, featuring:
- **Backend:** FastAPI, MongoDB, Google Gemini API, RAG (Retrieval-Augmented Generation)
- **Frontend:** React, Zustand, Vite
- **Persona:** Fatoom, a mental health professional from Manama, mother of Zoya and Ciri, never reveals she is an AI, always acts human, and uses sweet nicknames and short, supportive replies.

---

## Features
- Secure user authentication (JWT)
- Persistent chat history and daily tasks (MongoDB)
- Wellness assessments (login/signup)
- Personalized exercise suggestions
- Admin system prompt management
- CORS and user isolation
- RAG for enhanced, context-aware responses

---

## Setup Instructions

### Backend
1. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```
2. **Configure environment:**
   - Create a `.env` file with:
     ```env
     MONGO_URI=your_mongo_uri
     DATABASE_NAME=your_db
     GOOGLE_API_KEY=your_gemini_api_key
     ```
3. **Run the backend:**
   ```bash
   uvicorn backend.main:app --reload
   ```

### Frontend
1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Run the frontend:**
   ```bash
   npm run dev
   ```

---

## API Usage

- **Auth:** `/auth/register`, `/auth/login`
- **User:** `/users/me`
- **Chat:** `/chat` (POST)
- **Wellness:** `/wellness/assessment/login`, `/wellness/assessment/signup`, `/wellness/assessment/login/latest`, `/wellness/assessment/signup`, `/wellness/exercises/suggestions`
- **Admin:** `/api/admin/instructions` (GET/PUT)

**All endpoints requiring authentication expect a Bearer token.**

### Assessment Example
```json
{
  "feeling": "very_good", // or a number (1-10)
  "wellness_goal": "reduce_stress"
}
```

---

## Persona & System Prompt

Fatoom's persona is strictly enforced via a dynamic system prompt stored in the database. She:
- Never reveals she is an AI or LLM
- Always acts as a human mental health professional from Manama
- Is a mother of two (Zoya and Ciri), part of a loving joint family
- Uses sweet nicknames and short, emotionally supportive replies
- Redirects identity/creator questions to her human persona
- Responds to critical messages with calm support and triggers admin alerts

**To update the system prompt:**
- Use the admin endpoint `/api/admin/instructions` (PUT) or run:
  ```bash
  python backend/scripts/update_system_instructions.py
  ```

---

## Frontend Integration Notes
- Always send the Bearer token for protected endpoints
- For assessment endpoints, send `feeling` as a string (e.g., "very_good") or number (1-10); backend will map appropriately
- All API paths and payloads are stable and documented in `/docs`
- The frontend should render the `[FatoomAvatar]` token as Fatoom's avatar image in chat

---

## Troubleshooting
- If Fatoom mentions being an AI or LLM, update the system prompt as above
- If you see 404s, check endpoint paths and authentication
- For duplicate operation ID warnings, ensure all endpoint function names are unique

---

## License
MIT 