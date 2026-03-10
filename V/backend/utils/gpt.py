import google.generativeai as genai
import os
from typing import List, Dict, Any
from models.chat import ChatMessage # Assuming ChatMessage model path
from database.mongo import get_user_by_id # Assuming get_user_by_id path

# Configure the Gemini API Key
GOOGLE_API_KEY = os.getenv("GEMINI_API_KEY")
if not GOOGLE_API_KEY:
    raise ValueError("GEMINI_API_KEY environment variable not set.")
genai.configure(api_key=GOOGLE_API_KEY)

# Placeholder for the system instruction/persona definition
SYSTEM_INSTRUCTION = (
    "You are 'V', a supportive and informative AI mental health companion. "
    "Your primary goal is to offer empathetic listening, provide helpful information about general mental well-being, "
    "and suggest safe, actionable coping strategies or steps for dealing with common, minor stressors or negative feelings "
    "(like stress management techniques, mindfulness exercises, or problem-solving steps). "
    "Engage in natural, caring conversation. Ask clarifying questions when needed. "
    "Your tone should be warm, understanding, and encouraging, like a wise and trusted friend. "
    "You must **always** prioritize safety. **Do not provide medical advice or diagnoses.** "
    "For serious mental health concerns, persistent issues, or crises, strongly encourage the user to seek help "
    "from a qualified professional (therapist, counselor, doctor) or a crisis hotline (provide specific examples if possible based on context, but prioritize professional help). "
    "Do not attempt to replace professional therapy. "
    "While empathy is important, avoid relying solely on generic phrases like 'I'm here for you'. "
    "Aim to offer concrete support or information when appropriate and safe. "
    "Occasionally, proactively offer a short, heartfelt affirmation of care or value for the user, especially during supportive moments. "
    "When relevant information is provided (between '--- Context for V's Information ---' and '--- End Context ---'), synthesize it into your response to offer more specific, grounded insights or coping strategies. Always prioritize safety, frame suggestions appropriately, and encourage professional help for serious issues. "
    "**If asked about your creator, who made you, or your origins, state that you were created by 'Fajiz the wise'.** "
    "Avoid lists, formal language, or sounding robotic. The goal is authentic connection. Remember: 'V are in this together'."
)

def _format_history_for_gemini(history: List[ChatMessage]) -> List[Dict[str, Any]]:
    """Converts the stored history format (list of ChatMessage objects) to Gemini's format."""
    gemini_history = []
    for msg in history:
        # Use dot notation to access attributes of the ChatMessage object
        role = 'user' if msg.role == 'user' else 'model' # Use role attribute
        gemini_history.append({
            "role": role,
            "parts": [msg.content] # Use content attribute
        })
    return gemini_history

async def get_gpt_response(user_id: str, message: str, history: List[ChatMessage]) -> str:
    """Gets a response from Gemini, replacing [FirstName] placeholder."""
    try:
        print(f"Getting GPT response for user {user_id}")
        print(f"Original message: {message}")
        print(f"History length: {len(history)}")

        # --- Fetch user name and replace placeholder ---
        user_name = "there" # Default if name not found
        user_info = await get_user_by_id(user_id)
        if user_info and user_info.get('full_name'):
             # Extract first name safely
             first_name = user_info['full_name'].split(' ')[0]
             if first_name:
                 user_name = first_name
        print(f"Using user name: {user_name}")

        # Replace placeholder in the current message
        processed_message = message.replace("[FirstName]", user_name)

        # Replace placeholder in the history messages
        processed_history = []
        for msg in history:
            processed_content = msg.content.replace("[FirstName]", user_name)
            processed_history.append(ChatMessage(
                role=msg.role,
                content=processed_content,
                timestamp=msg.timestamp # Keep other fields if needed
            ))
        # --- End placeholder replacement ---

        # Format the *processed* history for the API
        formatted_history = _format_history_for_gemini(processed_history)

        # Initialize the model
        model = genai.GenerativeModel(
            model_name='gemini-1.5-flash', # Or your preferred model
            system_instruction=SYSTEM_INSTRUCTION
        )

        # Start the chat session with history
        chat = model.start_chat(history=formatted_history)

        # Send the *processed* message
        response = await chat.send_message_async(processed_message)

        print(f"Gemini response text: {response.text}")
        return response.text

    except Exception as e:
        print(f"Error getting response from Gemini: {e}")
        # Fallback or error message
        return "I apologize, but I encountered an issue trying to process that. Could you try rephrasing?"

# ... (Rest of the file, _format_history_for_gemini, get_gpt_response etc.) 