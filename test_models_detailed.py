import google.generativeai as genai
import os

api_key = os.getenv("GEMINI_API_KEY")
if not api_key:
    raise RuntimeError("Set GEMINI_API_KEY before running this script.")
genai.configure(api_key=api_key)

models_to_test = [
    "gemini-flash-latest",
    "gemini-1.5-flash",
    "gemini-2.0-flash",
    "gemini-2.0-flash-lite-preview-02-05",
    "gemini-pro"
]

print(f"Testing models with API Key: {api_key[:5]}...")

for model_name in models_to_test:
    print(f"\nTesting {model_name}...")
    try:
        model = genai.GenerativeModel(model_name)
        response = model.generate_content("Hello")
        print(f"SUCCESS: {model_name} responded: {response.text.strip()[:50]}...")
    except Exception as e:
        print(f"FAILED: {model_name} - {str(e)[:200]}...")
