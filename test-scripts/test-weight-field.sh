#!/bin/bash

# Test script for weight field in Animal

echo "🧪 Testing Animal weight field..."
echo ""

# Wait for API to be ready
sleep 2

# Test 1: Create an animal with weight
echo "Test 1: Creating animal with weight..."
CREATE_RESPONSE=$(curl -s -X POST http://localhost:3001/api/animals \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Dog",
    "species": "dog",
    "age": 3,
    "weight": 25.5,
    "description": "A test dog with weight",
    "shelterId": "test-shelter-id"
  }')

echo "Response: $CREATE_RESPONSE"
echo ""

# Extract animal ID from response (basic grep, assumes JSON contains "id":"...")
ANIMAL_ID=$(echo "$CREATE_RESPONSE" | grep -o '"id":"[^"]*"' | head -1 | sed 's/"id":"\(.*\)"/\1/')

if [ -n "$ANIMAL_ID" ]; then
  echo "✅ Animal created with ID: $ANIMAL_ID"

  # Test 2: Get the animal and verify weight
  echo ""
  echo "Test 2: Getting animal to verify weight..."
  GET_RESPONSE=$(curl -s http://localhost:3001/api/animals/$ANIMAL_ID)
  echo "Response: $GET_RESPONSE"

  # Check if weight is present
  if echo "$GET_RESPONSE" | grep -q '"weight":25.5'; then
    echo "✅ Weight field found in response!"
  else
    echo "❌ Weight field not found in response"
  fi

  # Test 3: Update the animal's weight
  echo ""
  echo "Test 3: Updating animal weight..."
  UPDATE_RESPONSE=$(curl -s -X PUT http://localhost:3001/api/animals/$ANIMAL_ID \
    -H "Content-Type: application/json" \
    -d '{"weight": 30.0}')
  echo "Response: $UPDATE_RESPONSE"

  # Verify update
  if echo "$UPDATE_RESPONSE" | grep -q '"weight":30'; then
    echo "✅ Weight updated successfully!"
  else
    echo "❌ Weight update failed"
  fi
else
  echo "❌ Failed to create animal (possibly shelter not found - need to seed database first)"
fi

echo ""
echo "🎉 Weight field testing complete!"
