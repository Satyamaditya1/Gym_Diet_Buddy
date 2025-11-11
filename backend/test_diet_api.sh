#!/bin/bash

# Test script for Diet API endpoints
BASE_URL="http://localhost:8000/api"

echo "=== Testing Diet API Endpoints ==="
echo ""

# Step 1: Login to get JWT token
echo "1. Logging in..."
LOGIN_RESPONSE=$(curl -s -X POST "$BASE_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "identifier": "satyamaditya1@gmail.com",
    "password": "Satyam@12345"
  }')

TOKEN=$(echo $LOGIN_RESPONSE | grep -o '"access_token":"[^"]*"' | cut -d'"' -f4)

if [ -z "$TOKEN" ]; then
  echo "❌ Login failed! Please update phone and password in this script."
  echo "Response: $LOGIN_RESPONSE"
  exit 1
fi

echo "✅ Login successful! Token obtained."
echo ""

# Step 2: Log a food entry
echo "2. Logging food entry: Chicken Breast 200g..."
ENTRY_RESPONSE=$(curl -s -X POST "$BASE_URL/diet/entry" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "meal_type": "lunch",
    "food_name": "chicken breast",
    "quantity": 200,
    "unit": "g"
  }')

echo "Response: $ENTRY_RESPONSE"
echo ""

# Step 3: Get today's entries
echo "3. Getting today's diet entries..."
TODAY_ENTRIES=$(curl -s -X GET "$BASE_URL/diet/today" \
  -H "Authorization: Bearer $TOKEN")

echo "Response: $TODAY_ENTRIES"
echo ""

# Step 4: Get daily summary
echo "4. Getting daily summary with goals..."
SUMMARY=$(curl -s -X GET "$BASE_URL/diet/summary/today" \
  -H "Authorization: Bearer $TOKEN")

echo "Response: $SUMMARY"
echo ""

# Step 5: Log water intake
echo "5. Logging 2 glasses of water..."
WATER_RESPONSE=$(curl -s -X POST "$BASE_URL/diet/water" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "glasses": 2
  }')

echo "Response: $WATER_RESPONSE"
echo ""

# Step 6: Get water intake
echo "6. Getting today's water intake..."
WATER_TODAY=$(curl -s -X GET "$BASE_URL/diet/water/today" \
  -H "Authorization: Bearer $TOKEN")

echo "Response: $WATER_TODAY"
echo ""

echo "=== Test Complete ==="
