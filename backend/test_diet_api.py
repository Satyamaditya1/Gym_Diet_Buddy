"""
Test script for Diet API endpoints using Python
Run this after starting your backend server
"""

import requests
import json

BASE_URL = "http://localhost:8000/api"

def print_response(title, response):
    print(f"\n{'='*60}")
    print(f"{title}")
    print(f"{'='*60}")
    print(f"Status Code: {response.status_code}")
    try:
        print(json.dumps(response.json(), indent=2))
    except:
        print(response.text)

def main():
    print("🧪 Testing Diet API Endpoints")
    
    # Step 1: Login
    print("\n1️⃣ Logging in...")
    login_data = {
        "identifier": "satyamaditya1@gmail.com",  # UPDATE THIS (email or phone)
        "password": "Satyam@12345"  # UPDATE THIS
    }
    
    response = requests.post(f"{BASE_URL}/auth/login", json=login_data)
    
    if response.status_code != 200:
        print("❌ Login failed! Please update phone and password.")
        print_response("Login Response", response)
        return
    
    token = response.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}
    print("✅ Login successful!")
    
    # Step 2: Log a food entry
    print("\n2️⃣ Logging food entry: Chicken Breast 200g...")
    entry_data = {
        "meal_type": "lunch",
        "food_name": "chicken breast",
        "quantity": 200,
        "unit": "g"
    }
    
    response = requests.post(
        f"{BASE_URL}/diet/entry",
        json=entry_data,
        headers=headers
    )
    print_response("Food Entry Response", response)
    
    # Step 3: Get today's entries
    print("\n3️⃣ Getting today's diet entries...")
    response = requests.get(f"{BASE_URL}/diet/today", headers=headers)
    print_response("Today's Entries", response)
    
    # Step 4: Get daily summary
    print("\n4️⃣ Getting daily summary with goals...")
    response = requests.get(f"{BASE_URL}/diet/summary/today", headers=headers)
    print_response("Daily Summary", response)
    
    # Step 5: Log water intake
    print("\n5️⃣ Logging 2 glasses of water...")
    water_data = {"glasses": 2}
    response = requests.post(
        f"{BASE_URL}/diet/water",
        json=water_data,
        headers=headers
    )
    print_response("Water Logging Response", response)
    
    # Step 6: Get water intake
    print("\n6️⃣ Getting today's water intake...")
    response = requests.get(f"{BASE_URL}/diet/water/today", headers=headers)
    print_response("Water Intake", response)
    
    # Step 7: Test different foods
    print("\n7️⃣ Testing more foods...")
    test_foods = [
        {"meal_type": "breakfast", "food_name": "oatmeal", "quantity": 100, "unit": "g"},
        {"meal_type": "snack", "food_name": "apple", "quantity": 1, "unit": "piece"},
        {"meal_type": "dinner", "food_name": "brown rice", "quantity": 150, "unit": "g"},
    ]
    
    for food in test_foods:
        print(f"\nLogging: {food['food_name']} ({food['quantity']}{food['unit']})...")
        response = requests.post(
            f"{BASE_URL}/diet/entry",
            json=food,
            headers=headers
        )
        if response.status_code == 200:
            data = response.json()
            print(f"✅ {food['food_name']}: {data['calories']} cal, {data['protein']}g protein")
        else:
            print(f"❌ Failed: {response.status_code}")
    
    print("\n" + "="*60)
    print("🎉 Test Complete!")
    print("="*60)

if __name__ == "__main__":
    main()
