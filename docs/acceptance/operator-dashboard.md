# Operator Dashboard — Acceptance Criteria

**Approved feature:** Operator dashboard — manage trains, schedules, fares; view bookings for own trains (MVP scope item 6; SRS DB-02).

---

## AC-DB-OP-01 — Create a train with coach/seat layout

**Preconditions:**
- User is authenticated as an operator (role: operator).
- Train number is unique.

**Given-When-Then:**
- **Given** an authenticated operator submits `trainNumber`, `name`, and `coachLayout` (array of coaches with `coachId`, `type`, and seats).
- **When** the server validates the coach layout and checks for duplicate `trainNumber`.
- **Then** a train record is created with `operatorId` set to the authenticated user's id.

**Expected behavior:**
- HTTP 201 with `{ success: true, data: { _id, trainNumber, name, operatorId, coachLayout, createdAt } }`.

**Success conditions:**
- Train created with `operatorId` = authenticated user.
- `trainNumber` is unique.

**Failure and edge cases:**
- Missing fields or invalid coach layout → HTTP 400.
- Duplicate `trainNumber` → HTTP 400.
- Unauthenticated → HTTP 401.
- User is not an operator → HTTP 403.
- Database error → HTTP 500.

---

## AC-DB-OP-02 — Update own train

**Preconditions:**
- User is authenticated as an operator.
- Train exists and `operatorId` matches the authenticated user.

**Given-When-Then:**
- **Given** an authenticated operator calls `PUT /api/operator/trains/:id` with valid partial update fields.
- **When** the server verifies the train belongs to the operator.
- **Then** the train is updated with the provided fields.

**Expected behavior:**
- HTTP 200 with `{ success: true, data: { _id, trainNumber, name, coachLayout, updatedAt } }`.

**Success conditions:**
- Train updated only if owned by the operator.

**Failure and edge cases:**
- Invalid fields → HTTP 400.
- Unauthenticated → HTTP 401.
- Train does not belong to operator → HTTP 403.
- Train not found → HTTP 404.
- Database error → HTTP 500.

---

## AC-DB-OP-03 — Create a schedule with route, times, running days, and fare

**Preconditions:**
- User is authenticated as an operator.
- Train exists and `operatorId` matches the authenticated user.
- Source and destination stations exist and are different.

**Given-When-Then:**
- **Given** an authenticated operator submits `trainId`, `sourceStationId`, `destStationId`, `departureTime`, `arrivalTime`, `runningDays`, and `fare` (>= 0).
- **When** the server validates the schedule data and checks train ownership.
- **Then** a schedule record is created with `isActive = true`.

**Expected behavior:**
- HTTP 201 with `{ success: true, data: { _id, trainId, sourceStationId, destStationId, departureTime, arrivalTime, runningDays, fare, isActive, createdAt } }`.

**Success conditions:**
- Schedule created linked to operator's train.
- `sourceStationId` != `destStationId`.
- `fare` >= 0.

**Failure and edge cases:**
- Missing fields, `sourceStationId` == `destStationId`, invalid time format, negative fare → HTTP 400.
- Unauthenticated → HTTP 401.
- Train does not belong to operator → HTTP 403.
- Train or station not found → HTTP 404.
- Database error → HTTP 500.

---

## AC-DB-OP-04 — Update own schedule

**Preconditions:**
- User is authenticated as an operator.
- Schedule exists and its train's `operatorId` matches the authenticated user.

**Given-When-Then:**
- **Given** an authenticated operator calls `PUT /api/operator/schedules/:id` with partial schedule fields.
- **When** the server verifies the schedule's train belongs to the operator.
- **Then** the schedule is updated (fares, times, active status).

**Expected behavior:**
- HTTP 200 with `{ success: true, data: { _id, fare, isActive, updatedAt } }`.

**Success conditions:**
- Schedule updated only for trains owned by the operator.

**Failure and edge cases:**
- Invalid fields → HTTP 400.
- Unauthenticated → HTTP 401.
- Schedule's train does not belong to operator → HTTP 403.
- Schedule not found → HTTP 404.
- Database error → HTTP 500.

---

## AC-DB-OP-05 — View bookings for own trains

**Preconditions:**
- User is authenticated as an operator.
- Bookings exist for schedules where `trainId.operatorId` matches the authenticated user.

**Given-When-Then:**
- **Given** an authenticated operator calls `GET /api/operator/bookings` with optional `status` and `trainId` filters.
- **When** the server queries bookings linked to schedules where `trainId.operatorId` matches the session user.
- **Then** only bookings for the operator's own trains are returned.

**Expected behavior:**
- HTTP 200 with `{ success: true, data: [ { _id, pnr, passengerName, travelDate, seats, fare, status, trainId, createdAt } ] }`.

**Success conditions:**
- Only own trains' bookings returned (PERM-02).
- Other operators' bookings are not visible.

**Failure and edge cases:**
- Unauthenticated → HTTP 401.
- User is not an operator → HTTP 403.
- Database error → HTTP 500.
