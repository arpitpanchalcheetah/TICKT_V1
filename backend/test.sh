#!/bin/bash
# ============================================================
# Ticketing Platform — End-to-End API Test Suite
# Run from: cd backend && bash test.sh
# Requires: backend running on :4000, jq installed
# ============================================================

BASE="http://localhost:4000/api"
PASS=0
FAIL=0

GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
BOLD='\033[1m'
NC='\033[0m'

pass() { echo -e "${GREEN}✅ PASS${NC}: $1"; ((PASS++)); }
fail() { echo -e "${RED}❌ FAIL${NC}: $1"; echo -e "   ${RED}↳ $2${NC}"; ((FAIL++)); }
section() { echo -e "\n${CYAN}${BOLD}── $1 ──${NC}"; }

field() {
  echo "$1" | python3 -c "import sys,json; d=json.load(sys.stdin); print(d.get('$2',''))" 2>/dev/null
}
has_field() {
  echo "$1" | python3 -c "import sys,json; d=json.load(sys.stdin); sys.exit(0 if '$2' in d else 1)" 2>/dev/null
}
is_array() {
  echo "$1" | python3 -c "import sys,json; d=json.load(sys.stdin); sys.exit(0 if isinstance(d,list) else 1)" 2>/dev/null
}
array_len() {
  echo "$1" | python3 -c "import sys,json; d=json.load(sys.stdin); print(len(d))" 2>/dev/null
}
array_field() {
  echo "$1" | python3 -c "import sys,json; d=json.load(sys.stdin); print(d[$2].get('$3',''))" 2>/dev/null
}
http_code() {
  curl -s -o /dev/null -w "%{http_code}" "$@"
}

echo ""
echo -e "${BOLD}╔══════════════════════════════════════════╗${NC}"
echo -e "${BOLD}║   Ticketing Platform — API Test Suite    ║${NC}"
echo -e "${BOLD}╚══════════════════════════════════════════╝${NC}"

# ── SEED ──────────────────────────────────────────────────
section "SEED DATABASE"
cd "$(dirname "$0")" && node src/scripts/seedEvents.js
if [ $? -eq 0 ]; then
  pass "Seed script ran successfully"
else
  fail "Seed script" "Seed failed — aborting"
  exit 1
fi

# ── HEALTH ────────────────────────────────────────────────
section "HEALTH CHECK"
STATUS=$(http_code "$BASE/health/live")
[ "$STATUS" = "200" ] && pass "GET /api/health/live → 200" || fail "GET /api/health/live" "Got $STATUS"

# ── AUTH — REGISTER ───────────────────────────────────────
section "AUTH — REGISTER & LOGIN"

# Register Alice (User A)
RES=$(curl -s -X POST "$BASE/auth/register" \
  -H "Content-Type: application/json" \
  -d '{"name":"Alice","email":"alice_test@test.com","password":"Test1234!"}')
TOKEN_A=$(field "$RES" "token")
[ -n "$TOKEN_A" ] && pass "Register Alice" || fail "Register Alice" "$RES"

# Register Bob (User B)
RES=$(curl -s -X POST "$BASE/auth/register" \
  -H "Content-Type: application/json" \
  -d '{"name":"Bob","email":"bob_test@test.com","password":"Test1234!"}')
TOKEN_B=$(field "$RES" "token")
[ -n "$TOKEN_B" ] && pass "Register Bob" || fail "Register Bob" "$RES"

# Login Alice
RES=$(curl -s -X POST "$BASE/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"alice_test@test.com","password":"Test1234!"}')
LOGIN_TOKEN=$(field "$RES" "token")
[ -n "$LOGIN_TOKEN" ] && pass "Login Alice (password auth)" || fail "Login Alice" "$RES"
TOKEN_A="$LOGIN_TOKEN"

# Login with wrong password
RES=$(curl -s -X POST "$BASE/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"alice_test@test.com","password":"wrongpass"}')
ERR=$(field "$RES" "error")
[ -n "$ERR" ] && pass "Login with wrong password → rejected" || fail "Wrong password test" "Should have returned error"

# ── WALLET ────────────────────────────────────────────────
section "WALLET"

# Get Alice wallet
RES=$(curl -s "$BASE/wallet" -H "Authorization: Bearer $TOKEN_A")
has_field "$RES" "balance" && pass "GET /wallet (Alice)" || fail "GET /wallet (Alice)" "$RES"

# Add ₹5000 to Alice
RES=$(curl -s -X POST "$BASE/wallet/add" \
  -H "Authorization: Bearer $TOKEN_A" \
  -H "Content-Type: application/json" \
  -d '{"amount":5000}')
BAL_A=$(field "$RES" "balance")
[ "$BAL_A" = "5000" ] && pass "Add ₹5000 to Alice → balance=5000" || fail "Add ₹5000 to Alice" "$RES"

# Add ₹5000 to Bob
RES=$(curl -s -X POST "$BASE/wallet/add" \
  -H "Authorization: Bearer $TOKEN_B" \
  -H "Content-Type: application/json" \
  -d '{"amount":5000}')
BAL_B=$(field "$RES" "balance")
[ "$BAL_B" = "5000" ] && pass "Add ₹5000 to Bob → balance=5000" || fail "Add ₹5000 to Bob" "$RES"

# Wallet transactions
RES=$(curl -s "$BASE/wallet/transactions" -H "Authorization: Bearer $TOKEN_A")
is_array "$RES" && pass "GET /wallet/transactions → array" || fail "GET /wallet/transactions" "$RES"

# ── EVENTS ────────────────────────────────────────────────
section "EVENTS"

RES=$(curl -s "$BASE/events")
is_array "$RES" && pass "GET /events → array" || fail "GET /events" "$RES"
EVENT_COUNT=$(array_len "$RES")
[ "$EVENT_COUNT" -ge 2 ] && pass "Events seeded → $EVENT_COUNT events found" || fail "Event count" "Expected ≥2, got $EVENT_COUNT"

EVENT_ID=$(array_field "$RES" 0 "_id")
TIER_NAME="VIP"
[ -n "$EVENT_ID" ] && pass "Extracted EVENT_ID: ${EVENT_ID:0:8}…" || fail "Extract EVENT_ID" "$RES"

# ── BUY PRIMARY TICKET ────────────────────────────────────
section "BUY PRIMARY TICKET"

IDEM_KEY="test-buy-$(date +%s)"
RES=$(curl -s -X POST "$BASE/tickets/buy" \
  -H "Authorization: Bearer $TOKEN_A" \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: $IDEM_KEY" \
  -d "{\"eventId\":\"$EVENT_ID\",\"tierName\":\"$TIER_NAME\"}")
TICKET_ID=$(echo "$RES" | python3 -c "import sys,json; d=json.load(sys.stdin); print(d.get('ticket',{}).get('_id',''))" 2>/dev/null)
[ -n "$TICKET_ID" ] && pass "Buy VIP ticket (Alice) → ticket created" || fail "Buy primary ticket" "$RES"

# Verify wallet deducted (₹5000 - ₹2000 = ₹3000)
RES=$(curl -s "$BASE/wallet" -H "Authorization: Bearer $TOKEN_A")
BAL_AFTER=$(field "$RES" "balance")
[ "$BAL_AFTER" = "3000" ] && pass "Alice wallet debited → balance=₹3000" || fail "Alice wallet debit" "Expected 3000, got $BAL_AFTER"

# ── IDEMPOTENCY TEST ──────────────────────────────────────
section "IDEMPOTENCY"

RES2=$(curl -s -X POST "$BASE/tickets/buy" \
  -H "Authorization: Bearer $TOKEN_A" \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: $IDEM_KEY" \
  -d "{\"eventId\":\"$EVENT_ID\",\"tierName\":\"$TIER_NAME\"}")
RES_BAL=$(curl -s "$BASE/wallet" -H "Authorization: Bearer $TOKEN_A")
BAL_IDEM=$(field "$RES_BAL" "balance")
[ "$BAL_IDEM" = "3000" ] && pass "Duplicate idempotency key → no double charge" || fail "Idempotency" "Expected 3000, got $BAL_IDEM"

# ── MY TICKETS ────────────────────────────────────────────
section "MY TICKETS"

RES=$(curl -s "$BASE/tickets/my" -H "Authorization: Bearer $TOKEN_A")
is_array "$RES" && pass "GET /tickets/my → array" || fail "GET /tickets/my" "$RES"
TICKET_COUNT=$(array_len "$RES")
[ "$TICKET_COUNT" -ge 1 ] && pass "Alice has $TICKET_COUNT ticket(s)" || fail "Alice ticket count" "Expected ≥1, got $TICKET_COUNT"

# ── RESELL ────────────────────────────────────────────────
section "RESELL"

# Resell at ₹1500 (within 2x cap of ₹2000)
RES=$(curl -s -X POST "$BASE/tickets/resell" \
  -H "Authorization: Bearer $TOKEN_A" \
  -H "Content-Type: application/json" \
  -d "{\"ticketId\":\"$TICKET_ID\",\"newPrice\":1500}")
has_field "$RES" "success" && pass "Alice lists ticket for resale at ₹1500" || fail "Resell ticket" "$RES"

# Resell above price cap (2x ₹2000 = max ₹4000, try ₹5000)
RES=$(curl -s -X POST "$BASE/tickets/resell" \
  -H "Authorization: Bearer $TOKEN_A" \
  -H "Content-Type: application/json" \
  -d "{\"ticketId\":\"$TICKET_ID\",\"newPrice\":5000}")
ERR=$(field "$RES" "error")
[ -n "$ERR" ] && pass "Resell above price cap → rejected" || fail "Price cap enforcement" "Should have rejected ₹5000"

# ── RESALE MARKETPLACE ────────────────────────────────────
section "RESALE MARKETPLACE"

RES=$(curl -s "$BASE/tickets/resale")
is_array "$RES" && pass "GET /tickets/resale → array" || fail "GET /tickets/resale" "$RES"
RESALE_COUNT=$(array_len "$RES")
[ "$RESALE_COUNT" -ge 1 ] && pass "Marketplace has $RESALE_COUNT listing(s)" || fail "Marketplace listings" "Expected ≥1, got $RESALE_COUNT"

# Try to buy own ticket (should fail)
RES=$(curl -s -X POST "$BASE/tickets/resale/buy" \
  -H "Authorization: Bearer $TOKEN_A" \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: test-own-$(date +%s)" \
  -d "{\"ticketId\":\"$TICKET_ID\"}")
ERR=$(field "$RES" "error")
[ -n "$ERR" ] && pass "Buy own ticket → rejected" || fail "Buy own ticket" "Should have returned error"

# Bob buys resale ticket
IDEM_RESALE="test-resale-$(date +%s)"
RES=$(curl -s -X POST "$BASE/tickets/resale/buy" \
  -H "Authorization: Bearer $TOKEN_B" \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: $IDEM_RESALE" \
  -d "{\"ticketId\":\"$TICKET_ID\"}")
has_field "$RES" "success" && pass "Bob buys resale ticket" || fail "Buy resale ticket" "$RES"

# ── ROYALTY VERIFICATION ──────────────────────────────────
section "ROYALTY VERIFICATION"

# Alice (seller) should have received: ₹1500 - 10% of ₹1500 = ₹1500 - ₹150 = ₹1350
# Alice wallet was ₹3000, + ₹1350 seller payout = ₹4350
RES=$(curl -s "$BASE/wallet" -H "Authorization: Bearer $TOKEN_A")
BAL_ALICE=$(field "$RES" "balance")
[ "$BAL_ALICE" = "4350" ] && pass "Alice received seller payout → balance=₹4350" || fail "Alice seller payout" "Expected 4350, got $BAL_ALICE"

# Bob paid ₹1500, started with ₹5000 → ₹3500
RES=$(curl -s "$BASE/wallet" -H "Authorization: Bearer $TOKEN_B")
BAL_BOB=$(field "$RES" "balance")
[ "$BAL_BOB" = "3500" ] && pass "Bob paid for resale → balance=₹3500" || fail "Bob wallet debit" "Expected 3500, got $BAL_BOB"

# Organizer should have received royalty: 10% of ₹1500 = ₹150
RES=$(curl -s -X POST "$BASE/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"organizer@test.com","password":"Test1234!"}')
TOKEN_ORG=$(field "$RES" "token")
RES=$(curl -s "$BASE/wallet" -H "Authorization: Bearer $TOKEN_ORG")
BAL_ORG=$(field "$RES" "balance")
[ "$BAL_ORG" = "150" ] && pass "Organizer received royalty → balance=₹150" || fail "Organizer royalty" "Expected 150, got $BAL_ORG"

# ── EDGE CASE: BUY WITHOUT FUNDS ─────────────────────────
section "EDGE CASES"

# Register a broke user
RES=$(curl -s -X POST "$BASE/auth/register" \
  -H "Content-Type: application/json" \
  -d '{"name":"Broke","email":"broke_test@test.com","password":"Test1234!"}')
TOKEN_BROKE=$(field "$RES" "token")

RES=$(curl -s -X POST "$BASE/tickets/buy" \
  -H "Authorization: Bearer $TOKEN_BROKE" \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: broke-test-$(date +%s)" \
  -d "{\"eventId\":\"$EVENT_ID\",\"tierName\":\"Regular\"}")
ERR=$(field "$RES" "error")
[ -n "$ERR" ] && pass "Buy without funds → rejected" || fail "Insufficient funds check" "Should have returned error"

# ── ANALYTICS ────────────────────────────────────────────
section "ANALYTICS"

RES=$(curl -s "$BASE/analytics/" -H "Authorization: Bearer $TOKEN_A")
has_field "$RES" "totalTickets" && pass "GET /analytics/ → stats returned" || fail "GET /analytics/" "$RES"
TOTAL_TICKETS=$(field "$RES" "totalTickets")
[ "$TOTAL_TICKETS" -ge 1 ] && pass "Analytics: totalTickets=$TOTAL_TICKETS" || fail "Analytics totalTickets" "Expected ≥1"

RES=$(curl -s "$BASE/analytics/top-users" -H "Authorization: Bearer $TOKEN_A")
is_array "$RES" && pass "GET /analytics/top-users → array" || fail "GET /analytics/top-users" "$RES"

RES=$(curl -s "$BASE/analytics/failed-tx" -H "Authorization: Bearer $TOKEN_A")
is_array "$RES" && pass "GET /analytics/failed-tx → array" || fail "GET /analytics/failed-tx" "$RES"

# ── CLEANUP ───────────────────────────────────────────────
section "CLEANUP TEST USERS"
node -e "
require('dotenv').config();
const mongoose = require('mongoose');
mongoose.connect(process.env.DB_URL).then(async () => {
  const User = require('./src/models/User');
  await User.deleteMany({ email: { \$in: ['alice_test@test.com','bob_test@test.com','broke_test@test.com'] } });
  console.log('Test users removed');
  process.exit(0);
}).catch(e => { console.error(e); process.exit(1); });
" && pass "Test users cleaned up" || fail "Cleanup" "Could not remove test users"

# ── SUMMARY ───────────────────────────────────────────────
echo ""
echo -e "${BOLD}╔══════════════════════════════════════════╗${NC}"
TOTAL=$((PASS + FAIL))
if [ $FAIL -eq 0 ]; then
  echo -e "${BOLD}║  ${GREEN}ALL $TOTAL TESTS PASSED ✅${NC}${BOLD}                   ║${NC}"
else
  echo -e "${BOLD}║  ${GREEN}$PASS passed${NC}${BOLD}  ${RED}$FAIL failed${NC}${BOLD}  (of $TOTAL)              ║${NC}"
fi
echo -e "${BOLD}╚══════════════════════════════════════════╝${NC}"
echo ""

[ $FAIL -eq 0 ] && exit 0 || exit 1
