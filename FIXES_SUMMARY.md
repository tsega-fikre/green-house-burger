# Green House Burger - Issues Fixed

## Issue 1: Call Waiter Feature ✅ WORKING
**Status:** Already functional, no changes needed
- Frontend: TableOrderPage has call waiter button with modal
- Backend: POST /waiter/call (public endpoint)
- Socket: Emits to `waiter:{waiterId}` room
- WaiterDashboard: Receives notification + plays beep

## Issue 2: Logged-in Users Asked for Name/Phone ✅ FIXED
**Status:** COMPLETED
**Changes Made:**
- Added `useAuthStore` import to TableOrderPage
- Created `openCheckout()` function that pre-fills name/phone from `user` object
- Updated checkout modal to show user card instead of input fields when logged in
- Removed duplicate name/phone inputs for authenticated users

## Issue 3: Table Session Context (Menu/Delivery Navigation)
**Status:** IN PROGRESS
**Problem:** When user scans table QR, clicking "Menu" or "Delivery" in navbar breaks table context
**Solution Options:**
1. Hide Menu/Delivery nav links when in table context
2. Keep user on table order page (it already has menu browsing)
3. Make navbar table-aware

**Decision:** Option 1 - Hide irrelevant links when at a table
**Files to modify:**
- `Navbar.jsx` - detect table context from URL and hide Menu/Delivery links

## Issue 4: Security - Hide Role Paths
**Status:** TODO
**Problem:** Users accessing /waiter, /admin, /kitchen, /driver see "Access Denied" page
**Solution:** ProtectedRoute should redirect silently without showing access denied page
**Files to modify:**
- `ProtectedRoute.jsx` - remove showMessage UI, just redirect to home

## Issue 5: Rating Security
**Status:** TODO  
**Problem:** Anyone can rate any order
**Solution:** Backend should verify the rater is the order's customer
**Files to modify:**
- `backend/src/controllers/rating.controller.js` - add customerId verification

## Issue 6: Table Occupancy Flow
**Status:** TODO
**Problems:**
a) Occupied table QR codes should be blocked
b) Waiter needs ability to manually free table
c) Table should auto-free when order completes

**Solutions:**
a) TableAuthPage - check table.status, block if OCCUPIED
b) WaiterDashboard - add "Free Table" button for occupied tables
c) Already exists in backend (waiter.completeOrder)

**Files to modify:**
- `TableAuthPage.jsx` - block occupied tables
- `WaiterDashboard.jsx` - add free table action
- `backend/src/routes/waiter.routes.js` - add free table endpoint
- `backend/src/controllers/waiter.controller.js` - add freeTable function

## Issue 7: Delivery Improvements
**Status:** TODO
**Problems:**
a) No map picker for delivery address
b) Driver sees orders before admin assigns them

**Solutions:**
a) Add map/geolocation input to DeliveryOrderPage (optional - can be future enhancement)
b) Admin MUST assign driver before driver can see order

**Files to modify:**
- `backend/src/controllers/admin.controller.js` - assignDriver sets status to READY
- `backend/src/controllers/driver.controller.js` - only show orders where driverId is set
- `AdminOrders.jsx` - only show "assign driver" for orders in ACCEPTED/PREPARING status

---

## Implementation Order:
1. ✅ Issue 2 - Logged-in user pre-fill
2. Issue 3 - Table context preservation  
3. Issue 4 - Security redirects
4. Issue 6 - Table occupancy
5. Issue 5 - Rating security
6. Issue 7 - Delivery flow
