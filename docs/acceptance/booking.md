# Booking — Acceptance Criteria

**Approved feature:** Booking creation — passenger details, atomic seat check, status `pending` → `confirmed`/`failed`, unique PNR (MVP scope item 3; SRS BK-01…04).

---

## AC-BK-01 — Create a pending booking with atomic seat check

**Preconditions:**
- User is authenticated as a passenger (role: passenger).
- Schedule exists and is active.
- Seats exist for the schedule + travel date and are `available`.
- Passenger name and phone are provided.

**Given-When-Then:**
- **Given** an authenticated passenger submits `scheduleId`, `travelDate`, `passengerName`, `passengerPhone`, and a non-empty `seats` array.
- **When** the server performs an atomic `findOneAndUpdate` on each selected seat where `status = "available"`.
- **Then** if all seats are available, each seat is marked `booked` with `bookedBy` set, and a `bookings` record is created with status `pending` and a unique `pnr`.

**Expected behavior:**
- HTTP 201 with `{ success: true, data: { _id, pnr, scheduleId, travelDate, status: "pending", fare, seats: [ { coachId, seatNo } ], paymentRequired: true } }`.

**Success conditions:**
- Booking record created with status `pending`.
- Unique `pnr` generated.
- All selected seats atomically marked `booked`.

**Failure and edge cases:**
- Missing fields or no seats provided → HTTP 400.
- One or more seats already `booked` (atomic check failed) → HTTP 409, entire booking aborted, no partial booking.
- Schedule not found → HTTP 404.
- Unauthenticated → HTTP 401.
- Database error → HTTP 500.
