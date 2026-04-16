import google.generativeai as genai
import os
import sys

# Append path to import ai_engine
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

try:
    from ai_engine.gemini_service import GeminiService
except ImportError:
    # If run from root, this might fail if not handled, so let's try direct import assuming we are in root
    sys.path.append(os.path.abspath(os.curdir))
    from ai_engine.gemini_service import GeminiService


print("Testing GeminiService with updated model...")

api_key = os.getenv("GEMINI_API_KEY")
if not api_key:
    raise RuntimeError("Set GEMINI_API_KEY before running this script.")

service = GeminiService(api_key=api_key)

if not service.model:
    print("FAILED: Model not initialized.")
else:
    print(f"Model initialized: {service.model.model_name}")
    try:
        # Try a simple generation
        print("Attempting generation...")
        response = service.model.generate_content("Hello")
        print(f"SUCCESS: {response.text}")
    except Exception as e:
        print(f"CAUGHT EXPECTED ERROR: {e}")
