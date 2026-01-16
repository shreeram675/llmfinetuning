import sys
import os
sys.path.append(os.path.abspath('ai_engine'))
sys.path.append(os.path.abspath('.'))

from ai_engine.inference import AIInferenceService

print("Initializing service...")
model_path = os.path.abspath("ai_engine/edu_lora_model")
service = AIInferenceService(model_path=model_path)

if service.model is None:
    print("ERROR: Model failed to load!")
    sys.exit(1)

print("\n" + "="*80)
print("Testing AI Prompt Mode")
print("="*80)

params = {
    "subject": "Physics",
    "grade": 12,
    "topic": "Magnetism",
    "difficulty": "Medium",
    "bloom_level": "Understand",
    "prompt": "Create a question about magnetic fields and their properties.",
    "count": 1
}

result = service.generate_assessment(mode="AI_PROMPT", **params)

print("\n" + "="*80)
print("FINAL RESULT:")
print("="*80)
import json
print(json.dumps(result, indent=2))
