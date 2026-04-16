import google.generativeai as genai
import os

api_key = os.getenv("GEMINI_API_KEY")
if not api_key:
    raise RuntimeError("Set GEMINI_API_KEY before running this script.")
genai.configure(api_key=api_key)

print("Listing all available models:")
try:
    models = genai.list_models()
    for m in models:
        print(f"Name: {m.name}")
        print(f"  Methods: {m.supported_generation_methods}")
        print(f"  Description: {m.description}")
except Exception as e:
    print(f"Error listing models: {e}")
