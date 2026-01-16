import google.generativeai as genai
import os

api_key = "AIzaSyDGq6fKoFAA6PlEPKRPFuzdugFkjFjRv5E"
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
