import requests

BASE_URL = "http://localhost:8000"

def test_gemini_generation():
    # 1. Login to get token
    print("Logging in...")
    try:
        resp = requests.post(f"{BASE_URL}/token", data={"username": "teacher@example.com", "password": "password123"})
        if resp.status_code != 200:
            # Try registering if login fails
            print("Login failed, trying to register...")
            resp = requests.post(f"{BASE_URL}/register", json={
                "email": "teacher@example.com", 
                "password": "password123", 
                "role": "teacher", 
                "standard": 10
            })
            if resp.status_code == 200:
                print("Registered.")
                resp = requests.post(f"{BASE_URL}/token", data={"username": "teacher@example.com", "password": "password123"})
            else:
                print(f"Registration failed: {resp.text}")
                return

        token = resp.json()["access_token"]
        print(f"Got token.")

        # 2. Call Generate with AI Prompt
        headers = {"Authorization": f"Bearer {token}"}
        payload = {
            "mode": "AI_PROMPT",
            "provider": "gemini",
            "subject": "Physics", # sending defaults just like frontend
            "grade": 12,
            "topic": "",
            "difficulty": "medium",
            "bloom_level": "Understand",
            "count": 3,
            "prompt": "Create 3 questions about Newton's laws."
        }
        
        print("Sending generation request...")
        resp = requests.post(f"{BASE_URL}/questions/generate", json=payload, headers=headers)
        
        print(f"Status Code: {resp.status_code}")
        try:
            print(f"Response JSON: {resp.json()}")
        except Exception as e:
            print(f"Response Text (Not JSON): {resp.text}")
            print(f"JSON Parse Error: {e}")

    except Exception as e:
        print(f"Test failed with exception: {e}")

if __name__ == "__main__":
    test_gemini_generation()
