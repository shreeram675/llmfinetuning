import json
import requests

BASE_URL = "http://localhost:8000"
EMAIL = "test_teacher@example.com"
PASSWORD = "password123"

def get_token():
    # Try to login
    login_res = requests.post(f"{BASE_URL}/token", data={"username": EMAIL, "password": PASSWORD})
    if login_res.status_code == 200:
        return login_res.json()["access_token"]
    
    # login failed, try to register
    print(f"Login failed, registering {EMAIL}...")
    reg_payload = {
        "email": EMAIL,
        "password": PASSWORD,
        "role": "teacher",
        "standard": 12
    }
    reg_res = requests.post(f"{BASE_URL}/register", json=reg_payload)
    if reg_res.status_code == 200:
        print("Registration successful.")
        login_res = requests.post(f"{BASE_URL}/token", data={"username": EMAIL, "password": PASSWORD})
        return login_res.json()["access_token"]
    else:
        print(f"Registration failed: {reg_res.text}")
        return None

def test_manual_config(token):
    print("\n--- Testing MANUAL_CONFIGURATION mode ---")
    payload = {
        "mode": "MANUAL_CONFIGURATION",
        "subject": "Bio",
        "grade": 10,
        "topic": "Cell Structure",
        "difficulty": "medium",
        "bloom_level": "Understand",
        "count": 2
    }
    headers = {"Authorization": f"Bearer {token}"}
    res = requests.post(f"{BASE_URL}/questions/generate", json=payload, headers=headers)
    
    if res.status_code == 200:
        data = res.json()
        print(f"Response Title: {data.get('title')}")
        questions = data.get('questions', [])
        print(f"Generated {len(questions)} questions:")
        for q in questions:
            print(f"- [{q['type']}] ({q['marks']} marks) {q['text'][:60]}...")
            print(f"  Ans: {q['answer'][:60]}...")
    else:
        print(f"Error ({res.status_code}): {res.text}")

def test_ai_prompt(token):
    print("\n--- Testing AI_PROMPT mode ---")
    payload = {
        "mode": "AI_PROMPT",
        "prompt": "Create 2 MCQ questions about Python programming for Class 11 Computer Science at Analyze bloom level."
    }
    headers = {"Authorization": f"Bearer {token}"}
    res = requests.post(f"{BASE_URL}/questions/generate", json=payload, headers=headers)
    
    if res.status_code == 200:
        data = res.json()
        print(f"Response Title: {data.get('title')}")
        questions = data.get('questions', [])
        print(f"Generated {len(questions)} questions:")
        for q in questions:
            print(f"- [{q['type']}] ({q['marks']} marks) {q['text'][:60]}...")
    else:
        print(f"Error ({res.status_code}): {res.text}")

if __name__ == "__main__":
    token = get_token()
    if token:
        test_manual_config(token)
        test_ai_prompt(token)
    else:
        print("Could not obtain authentication token.")
