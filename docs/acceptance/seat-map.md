# Seat Map — Acceptance Criteria

**Approved feature:** Seat map view — available vs booked seats per schedule and date, no temporary lock (MVP scope item 2; SRS SEAT-01).

---

## AC-SEAT-01 — View seat map for a schedule and date

**Preconditions:**
- `seats` collection contains seat documents for the given `scheduleId` and `travelDate`.
- Schedule id is valid.

**Given-When-Then:**
- **Given** a valid schedule `id` path parameter and a `date` query parameter (YYYY-MM-DD).
- **When** the server queries `seats` where `scheduleId` = id and `travelDate` = date.
- **Then** each seat is returned with status `available` or `booked`.

**Expected behavior:**
- HTTP 200 with `{ success: true, data: { scheduleId, travelDate, seats: [ { _id, coachId, seatNo, status: "available"|"booked", bookedBy: null|ObjectId } ] } }`.

**Success conditions:**
- Seat map shows correct status per seat.
- `bookedBy` is null for available seats, set for booked seats.

**Failure and edge cases:**
- Missing `date` query parameter → HTTP 400.
- Schedule not found or no seats for that date → HTTP 404.
- Database error → HTTP 500.
