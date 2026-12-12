# Passenger Dashboard — Acceptance Criteria

**Approved feature:** Passenger dashboard — view own bookings and profile (MVP scope item 5; SRS DB-01).

---

## AC-DB-PAX-01 — View own bookings

**Preconditions:**
- User is authenticated as a passenger.
- `bookings` collection contains records where `userId` matches the authenticated user.

**Given-When-Then:**
- **Given** an authenticated passenger calls `GET /api/bookings` with optional `status` filter.
- **When** the server queries bookings where `userId` matches the session user.
- **Then** only the authenticated passenger's bookings are returned.

**Expected behavior:**
- HTTP 200 with `{ success: true, data: [ { _id, pnr, scheduleId, travelDate, passengerName, seats, fare, status, createdAt } ] }`.
- If `status` filter provided, only bookings matching that status are returned.

**Success conditions:**
- Only own bookings returned (PERM-03).
- Other passengers' bookings are not visible.

**Failure and edge cases:**
- Unauthenticated → HTTP 401.
- Database error → HTTP 500.

---

## AC-DB-PAX-02 — View booking detail

**Preconditions:**
- User is authenticated as a passenger.
- Booking exists and `userId` matches the authenticated user.

**Given-When-Then:**
- **Given** an authenticated passenger calls `GET /api/bookings/:id` with a valid booking id.
- **When** the server checks ownership and retrieves the booking.
- **Then** the booking details are returned only if the booking belongs to the authenticated passenger.

**Expected behavior:**
- HTTP 200 with full booking details including `paymentId`, `paidAt`, `createdAt`, `updatedAt`.

**Success conditions:**
- Booking detail returned for own booking.
- 403 if booking belongs to another passenger.

**Failure and edge cases:**
- Unauthenticated → HTTP 401.
- Booking does not belong to passenger → HTTP 403.
- Booking not found → HTTP 404.
- Database error → HTTP 500.

---

## AC-DB-PAX-03 — View own profile

**Preconditions:**
- User is authenticated (any role).
- `users` collection contains a record with `role` linked to the BetterAuth user id.

**Given-When-Then:**
- **Given** an authenticated user calls `GET /api/user/profile`.
- **When** the server retrieves the user's role and BetterAuth profile info.
- **Then** profile data is returned including `role`, `email` (from BetterAuth), and `name` (from BetterAuth).

**Expected behavior:**
- HTTP 200 with `{ success: true, data: { _id, role, email, name, createdAt } }`.

**Success conditions:**
- Profile returned for authenticated user.
- Email and name sourced from BetterAuth, not from the `users` collection.

**Failure and edge cases:**
- Unauthenticated → HTTP 401.
- Database error → HTTP 500.
