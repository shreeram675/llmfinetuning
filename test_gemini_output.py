import sys
import os
sys.path.append(os.path.abspath('ai_engine'))
sys.path.append(os.path.abspath('.'))

from ai_engine.gemini_service import GeminiService
import json

api_key = os.getenv("GEMINI_API_KEY")
if not api_key:
    raise RuntimeError("Set GEMINI_API_KEY before running this script.")

print("Initializing GeminiService...")
service = GeminiService(api_key=api_key)

print("Generating assessment...")
params = {
    "subject": "Physics",
    "grade": 12,
    "topic": "Electric Fields",
    "difficulty": "Easy",
    "bloom_level": "Remember",
    "prompt": "give me 5 remember easy questions on electric fields",
    "count": 5
}

result = service.generate_assessment(mode="AI_PROMPT", **params)

print("\n" + "="*80)
print("FINAL RESULT:")
print("="*80)
print(json.dumps(result, indent=2))
if "error" in result:
    print("\nFAILED!")
    sys.exit(1)
else:
    print("\nSUCCESS!")
