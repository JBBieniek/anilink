#!/bin/bash

# Comprehensive API Testing Script
# Tests all endpoints with various scenarios

API_BASE="http://localhost:3001/api"
LOG_FILE="/tmp/api-test-results.log"

echo "=== AniLink Comprehensive API Testing ===" > "$LOG_FILE"
echo "Started: $(date)" >> "$LOG_FILE"
echo "" >> "$LOG_FILE"

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

PASSED=0
FAILED=0

# Test function
test_endpoint() {
    local method=$1
    local endpoint=$2
    local expected_status=$3
    local description=$4
    local data=$5

    echo -n "Testing: $description... "

    if [ "$method" = "GET" ]; then
        response=$(curl -s -o /dev/null -w "%{http_code}" "$API_BASE$endpoint")
    else
        response=$(curl -s -o /dev/null -w "%{http_code}" -X "$method" -H "Content-Type: application/json" -d "$data" "$API_BASE$endpoint")
    fi

    if [ "$response" = "$expected_status" ]; then
        echo -e "${GREEN}✓ PASS${NC} (HTTP $response)"
        echo "[PASS] $description - HTTP $response" >> "$LOG_FILE"
        ((PASSED++))
    else
        echo -e "${RED}✗ FAIL${NC} (Expected $expected_status, got $response)"
        echo "[FAIL] $description - Expected $expected_status, got $response" >> "$LOG_FILE"
        ((FAILED++))
    fi
}

echo ""
echo "========================"
echo "1. VOLUNTEERS ENDPOINTS"
echo "========================"

test_endpoint "GET" "/volunteers" "200" "Get all volunteers"
test_endpoint "GET" "/volunteers?status=active" "200" "Filter volunteers by status"
test_endpoint "GET" "/volunteers?page=1&pageSize=10" "200" "Paginated volunteers"
test_endpoint "GET" "/volunteers?shelterId=invalid-id" "200" "Filter by invalid shelter (should return empty)"

echo ""
echo "========================"
echo "2. SHELTERS ENDPOINTS"
echo "========================"

test_endpoint "GET" "/shelters" "200" "Get all shelters"
test_endpoint "GET" "/shelters?page=1&pageSize=5" "200" "Paginated shelters"
test_endpoint "GET" "/shelters?city=New York" "200" "Filter shelters by city"

echo ""
echo "========================"
echo "3. ANIMALS ENDPOINTS"
echo "========================"

test_endpoint "GET" "/animals" "200" "Get all animals"
test_endpoint "GET" "/animals?species=dog" "200" "Filter animals by species"
test_endpoint "GET" "/animals?status=available" "200" "Filter animals by status"
test_endpoint "GET" "/animals?minLevel=5" "200" "Filter animals by min level"
test_endpoint "GET" "/animals?pageSize=20" "200" "Paginated animals"

echo ""
echo "========================"
echo "4. ERRANDS ENDPOINTS"
echo "========================"

test_endpoint "GET" "/errands" "200" "Get all errands"
test_endpoint "GET" "/errands?status=scheduled" "200" "Filter errands by status"
test_endpoint "GET" "/errands?available=true" "200" "Get available errands"

echo ""
echo "========================"
echo "5. ACTIVITIES ENDPOINTS"
echo "========================"

test_endpoint "GET" "/activities" "200" "Get all activities"
test_endpoint "GET" "/activities?page=1&pageSize=50" "200" "Paginated activities"

echo ""
echo "========================"
echo "6. ATTESTATIONS ENDPOINTS"
echo "========================"

# We need a real volunteer ID for these tests
VOLUNTEER_ID=$(curl -s "$API_BASE/volunteers?status=active&pageSize=1" | python3 -c "import sys, json; d=json.load(sys.stdin); print(d['data'][0]['id'] if d['data'] else '')")

if [ ! -z "$VOLUNTEER_ID" ]; then
    test_endpoint "GET" "/volunteers/$VOLUNTEER_ID/attestations" "200" "Get volunteer attestations"
else
    echo -e "${YELLOW}⚠ SKIP${NC} Attestation tests (no active volunteer found)"
fi

echo ""
echo "========================"
echo "7. HEALTH & ROOT"
echo "========================"

test_endpoint "GET" "/" "200" "API root endpoint" "" "" "http://localhost:3001"
test_endpoint "GET" "/health" "200" "Health check endpoint" "" "" "http://localhost:3001"

echo ""
echo "========================"
echo "SUMMARY"
echo "========================"
echo -e "${GREEN}Passed: $PASSED${NC}"
echo -e "${RED}Failed: $FAILED${NC}"
echo ""

echo "" >> "$LOG_FILE"
echo "=== Summary ===" >> "$LOG_FILE"
echo "Passed: $PASSED" >> "$LOG_FILE"
echo "Failed: $FAILED" >> "$LOG_FILE"
echo "Completed: $(date)" >> "$LOG_FILE"

echo "Full log saved to: $LOG_FILE"

if [ $FAILED -gt 0 ]; then
    exit 1
fi

exit 0
