#!/bin/bash

echo "🧪 Testing Volunteer Errand Overlap Validation"
echo ""

# Get a volunteer ID
VOLUNTEER_ID=$(curl -s "http://localhost:3001/api/volunteers?pageSize=1" | grep -o '"id":"[^"]*"' | head -1 | sed 's/"id":"\(.*\)"/\1/')
echo "Using volunteer ID: $VOLUNTEER_ID"
echo ""

# Get a shelter and offer for creating test errands
SHELTER_ID=$(curl -s "http://localhost:3001/api/shelters?pageSize=1" | grep -o '"id":"[^"]*"' | head -1 | sed 's/"id":"\(.*\)"/\1/')
OFFER_ID=$(curl -s "http://localhost:3001/api/errands?pageSize=1" | grep -o '"offerId":"[^"]*"' | head -1 | sed 's/"offerId":"\(.*\)"/\1/')

echo "Using shelter ID: $SHELTER_ID"
echo "Using offer ID: $OFFER_ID"
echo ""

# Create two overlapping errands for tomorrow
TOMORROW=$(date -d "+1 day" +%Y-%m-%d)

echo "Creating Errand 1: $TOMORROW 09:00-11:00"
ERRAND1=$(curl -s -X POST http://localhost:3001/api/errands \
  -H "Content-Type: application/json" \
  -d "{
    \"shelterId\": \"$SHELTER_ID\",
    \"offerId\": \"$OFFER_ID\",
    \"scheduledDate\": \"$TOMORROW\",
    \"startTime\": \"09:00\",
    \"endTime\": \"11:00\",
    \"recurrenceType\": \"once\",
    \"isPaid\": false
  }")

ERRAND1_ID=$(echo "$ERRAND1" | grep -o '"id":"[^"]*"' | head -1 | sed 's/"id":"\(.*\)"/\1/')
echo "Created Errand 1 with ID: $ERRAND1_ID"
echo ""

echo "Creating Errand 2: $TOMORROW 10:00-12:00 (overlaps with Errand 1)"
ERRAND2=$(curl -s -X POST http://localhost:3001/api/errands \
  -H "Content-Type: application/json" \
  -d "{
    \"shelterId\": \"$SHELTER_ID\",
    \"offerId\": \"$OFFER_ID\",
    \"scheduledDate\": \"$TOMORROW\",
    \"startTime\": \"10:00\",
    \"endTime\": \"12:00\",
    \"recurrenceType\": \"once\",
    \"isPaid\": false
  }")

ERRAND2_ID=$(echo "$ERRAND2" | grep -o '"id":"[^"]*"' | head -1 | sed 's/"id":"\(.*\)"/\1/')
echo "Created Errand 2 with ID: $ERRAND2_ID"
echo ""

# Test 1: Claim the first errand (should succeed)
echo "Test 1: Claiming first errand (should succeed)"
CLAIM1=$(curl -s -X POST http://localhost:3001/api/errands/$ERRAND1_ID/claim \
  -H "Content-Type: application/json" \
  -d "{\"volunteerId\": \"$VOLUNTEER_ID\"}")

if echo "$CLAIM1" | grep -q '"success":true'; then
  echo "✅ Successfully claimed first errand"
else
  echo "❌ Failed to claim first errand"
  echo "Response: $CLAIM1"
fi
echo ""

# Test 2: Try to claim the overlapping errand (should fail)
echo "Test 2: Claiming overlapping errand (should fail with conflict error)"
CLAIM2=$(curl -s -X POST http://localhost:3001/api/errands/$ERRAND2_ID/claim \
  -H "Content-Type: application/json" \
  -d "{\"volunteerId\": \"$VOLUNTEER_ID\"}")

if echo "$CLAIM2" | grep -q "overlaps"; then
  echo "✅ Correctly rejected overlapping errand"
  echo "Error message: $(echo "$CLAIM2" | grep -o '"error":"[^"]*"')"
else
  echo "❌ Did not detect overlap - this is a problem!"
  echo "Response: $CLAIM2"
fi
echo ""

# Create a non-overlapping errand to verify the system still allows valid claims
echo "Creating Errand 3: $TOMORROW 13:00-15:00 (no overlap)"
ERRAND3=$(curl -s -X POST http://localhost:3001/api/errands \
  -H "Content-Type: application/json" \
  -d "{
    \"shelterId\": \"$SHELTER_ID\",
    \"offerId\": \"$OFFER_ID\",
    \"scheduledDate\": \"$TOMORROW\",
    \"startTime\": \"13:00\",
    \"endTime\": \"15:00\",
    \"recurrenceType\": \"once\",
    \"isPaid\": false
  }")

ERRAND3_ID=$(echo "$ERRAND3" | grep -o '"id":"[^"]*"' | head -1 | sed 's/"id":"\(.*\)"/\1/')
echo "Created Errand 3 with ID: $ERRAND3_ID"
echo ""

# Test 3: Claim non-overlapping errand (should succeed)
echo "Test 3: Claiming non-overlapping errand (should succeed)"
CLAIM3=$(curl -s -X POST http://localhost:3001/api/errands/$ERRAND3_ID/claim \
  -H "Content-Type: application/json" \
  -d "{\"volunteerId\": \"$VOLUNTEER_ID\"}")

if echo "$CLAIM3" | grep -q '"success":true'; then
  echo "✅ Successfully claimed non-overlapping errand"
else
  echo "❌ Failed to claim non-overlapping errand (should have succeeded)"
  echo "Response: $CLAIM3"
fi
echo ""

echo "🎉 Volunteer overlap validation testing complete!"
