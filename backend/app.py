# It handles conversation history and communicates with the Gemini API.

import requests
import json
import time
import os 
from dotenv import load_dotenv

load_dotenv()


#  API key is loaded securely from the environment variable 'GEMINI_API_KEY'
API_KEY = os.environ.get('GEMINI_API_KEY')
MODEL_NAME = "gemini-2.5-flash-preview-09-2025"
API_URL = f"https://generativelanguage.googleapis.com/v1beta/models/{MODEL_NAME}:generateContent?key={API_KEY}"

# Stores the full conversation history (context)
chat_history = []

def send_message(user_message):
    """Sends the user's message and history to the model and returns the AI response."""
    
    # Add the user's message to the history list
    chat_history.append({"role": "user", "parts": [{"text": user_message}]})

    # Construct the JSON payload for the API request
    payload = {
        "contents": chat_history,
        "systemInstruction": {
            "parts": [{"text": "You are Eterna, a helpful and friendly chatbot. Keep your answers concise and conversational."}]
        },
        "generationConfig": { 
            "temperature": 0.7,
            "maxOutputTokens": 500,
        }
    }

    max_retries = 5
    for i in range(max_retries):
        try:
            print("Eterna is thinking...")
            
            # Make the POST request
            response = requests.post(
                API_URL, 
                headers={'Content-Type': 'application/json'},
                data=json.dumps(payload)
            )
            response.raise_for_status() # Check for bad status codes

            result = response.json()
            
            # Extract the text from the response
            model_response = result.get('candidates', [{}])[0]\
                                   .get('content', {})\
                                   .get('parts', [{}])[0]\
                                   .get('text', "Sorry, I had trouble generating a response.")
            
            # Add the model's reply to the history before returning
            chat_history.append({"role": "model", "parts": [{"text": model_response}]})
            return model_response

        except requests.exceptions.HTTPError as e:
            # Handle API-specific errors
            print(f"Error: {e}. Check API key and service status.")
            
            if i < max_retries - 1:
                delay = 2 ** i
                print(f"Retrying in {delay} seconds...")
                time.sleep(delay)
            else:
                return "Connection failed after multiple retries."
        except Exception as e:
             return f"An unexpected error occurred: {e}"
             

def main():
    """Starts the command-line chat loop."""
    print("-" * 50)
    print("Welcome to Eterna Chatbot!")
    print("Your conversation history is saved until you exit.")
    print("Type 'quit' or 'exit' to end the chat.")
    print("-" * 50)

    print("Eterna: Hello! I'm your Eterna. What's on your mind today?")

    while True:
        user_input = input("You: ")
        
        if user_input.lower() in ['quit', 'exit']:
            print("\nEterna: Talk to you later! Goodbye.")
            break
        
        if not user_input.strip():
            continue
            
        ai_response = send_message(user_input)
        print(f"Eterna: {ai_response}\n")


if __name__ == "__main__":
    if API_KEY is None:
        print("\nFATAL ERROR: The GEMINI_API_KEY environment variable is not set.")
        print("Please set the environment variable before running the script.")
    else:
        main()
