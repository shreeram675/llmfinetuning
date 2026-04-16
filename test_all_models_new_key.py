import google.generativeai as genai
import os
import time

api_key = os.getenv("GEMINI_API_KEY")
if not api_key:
    raise RuntimeError("Set GEMINI_API_KEY before running this script.")
genai.configure(api_key=api_key)

models_to_test = [
    "gemini-1.5-flash",
    "gemini-1.5-flash-latest",
    "gemini-1.5-flash-001",
    "gemini-1.5-pro",
    "gemini-pro",
    "gemini-2.0-flash-exp",
    "gemini-2.0-flash"
]

print(f"Testing models with NEW Key: {api_key[:10]}...")

for model_name in models_to_test:
    print(f"\n--- Testing {model_name} ---")
    try:
        model = genai.GenerativeModel(model_name)
        response = model.generate_content("Hello, satisfy my request with a single word.")
        print(f"SUCCESS: {model_name} responded: {response.text.strip()}")
        # If success, we found a winner!
    except Exception as e:
        error_str = str(e)
        if "404" in error_str:
             print(f"FAILED: 404 Not Found")
        elif "429" in error_str:
             print(f"FAILED: 429 Rate Limit Exceeded")
        else:
             print(f"FAILED: {error_str[:100]}...")
    
    time.sleep(1) # Be nice to the rate limiter!
