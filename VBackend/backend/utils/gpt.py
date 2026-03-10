import os
import google.generativeai as genai
from dotenv import load_dotenv
from typing import List, Dict, Any
import time
from datetime import datetime, timedelta

from models.chat import ChatMessage
from utils.rag_service import search_knowledge_base
from database.mongo import get_system_instructions

load_dotenv()

GOOGLE_API_KEY = os.getenv("GOOGLE_API_KEY")

if not GOOGLE_API_KEY:
    print("Error: GOOGLE_API_KEY not found in .env file.")
else:
    try:
        # Configure with the latest version
        genai.configure(api_key=GOOGLE_API_KEY)
        # Set the model configuration
        generation_config = {
            "temperature": 0.9,
            "top_p": 1,
            "top_k": 1,
            "max_output_tokens": 2048,
        }
        safety_settings = [
            {
                "category": "HARM_CATEGORY_HARASSMENT",
                "threshold": "BLOCK_MEDIUM_AND_ABOVE"
            },
            {
                "category": "HARM_CATEGORY_HATE_SPEECH",
                "threshold": "BLOCK_MEDIUM_AND_ABOVE"
            },
            {
                "category": "HARM_CATEGORY_SEXUALLY_EXPLICIT",
                "threshold": "BLOCK_MEDIUM_AND_ABOVE"
            },
            {
                "category": "HARM_CATEGORY_DANGEROUS_CONTENT",
                "threshold": "BLOCK_MEDIUM_AND_ABOVE"
            },
        ]
    except Exception as e:
        print(f"Error configuring Google AI SDK: {e}")

# Rate limiting configuration
RATE_LIMIT_WINDOW = 60  # 1 minute window
MAX_REQUESTS_PER_MINUTE = 30  # Adjust based on your quota
request_timestamps = []

def _format_history_for_gemini(history: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    """Converts the stored history format (list of dictionaries) to Gemini's format."""
    gemini_history = []
    for msg in history:
        role_from_db = msg.get('role')
        content_from_db = msg.get('content', '')

        role = 'user' if role_from_db == 'user' else 'model'
        gemini_history.append({
            "role": role,
            "parts": [content_from_db]
        })
    return gemini_history

def _check_rate_limit():
    """Check if we're within rate limits and clean up old timestamps."""
    global request_timestamps
    current_time = datetime.now()
    
    # Remove timestamps older than the window
    request_timestamps = [ts for ts in request_timestamps 
                         if current_time - ts < timedelta(seconds=RATE_LIMIT_WINDOW)]
    
    # Check if we're over the limit
    if len(request_timestamps) >= MAX_REQUESTS_PER_MINUTE:
        oldest_request = request_timestamps[0]
        wait_time = RATE_LIMIT_WINDOW - (current_time - oldest_request).total_seconds()
        if wait_time > 0:
            raise Exception(f"Rate limit exceeded. Please wait {int(wait_time)} seconds before trying again.")
    
    # Add current timestamp
    request_timestamps.append(current_time)

def get_gpt_response(user_id: str, message: str, history: List[Dict[str, Any]]) -> str:
    """Gets a response from Google Gemini, using dynamic system instructions and RAG context."""
    try:
        # Check rate limits before making the request
        _check_rate_limit()

        # Get system instructions
        system_instructions = get_system_instructions()
        if not system_instructions:
            print("Warning: No system instructions found, using default.")
            system_instructions = "You are a helpful AI assistant."

        # Initialize the model with configuration
        model = genai.GenerativeModel(
            model_name='gemini-1.5-pro-latest',
            generation_config=generation_config,
            safety_settings=safety_settings
        )
        
        # --- RAG Context Retrieval --- #
        is_context_relevant = False
        retrieved_context_text = ""
        
        # 1. Search knowledge base
        search_results = search_knowledge_base(message)
        
        if search_results:
            print(f"Retrieved {len(search_results)} context snippets for RAG.")
            help_keywords = ["help", "support", "advice", "cope", "feel", "struggl", "anxi", "depress", "stress"]
            query_seems_support_related = any(kw in message.lower() for kw in help_keywords)
            
            if query_seems_support_related:
                is_context_relevant = True
                retrieved_context_text += "\n\n--- Context for V's Information ---"
                for i, result in enumerate(search_results):
                    content_snippet = result.get('content', '')[:750]
                    retrieved_context_text += f"\n[Source: {result.get('filename', '?')}]\n{content_snippet}\n--- End Source ---"
                retrieved_context_text += "\n--- End Context ---"
                retrieved_context_text += "\n(V, use the context above to inform your response naturally, staying true to your persona and safety guidelines.)\n"

        # 2. Format history for Gemini
        formatted_history = _format_history_for_gemini(history)

        # 3. Start chat session with history
        chat_session = model.start_chat(history=formatted_history)

        # 4. Augment the user's message if context is relevant
        message_to_send = message
        if is_context_relevant:
            message_to_send = retrieved_context_text + "\nUser Query: " + message

        # 5. Send the message to Gemini with retry logic
        max_retries = 3
        retry_delay = 5  # seconds
        
        for attempt in range(max_retries):
            try:
                print(f"Sending message to Gemini (length: {len(message_to_send)} chars)")
                response = chat_session.send_message(message_to_send)
                return response.text.strip()
            except Exception as e:
                if "429" in str(e) and attempt < max_retries - 1:
                    print(f"Rate limit hit, retrying in {retry_delay} seconds...")
                    time.sleep(retry_delay)
                    retry_delay *= 2  # Exponential backoff
                    continue
                raise e

    except Exception as e:
        error_message = str(e)
        if "429" in error_message:
            return "I'm currently experiencing high demand. Please try again in a few moments."
        elif "quota" in error_message.lower():
            return "I'm temporarily unavailable due to service limits. Please try again later."
        else:
            print(f"Error getting response from Google Gemini (with RAG): {e}")
            return "I'm currently experiencing technical difficulties. Please try again later." 