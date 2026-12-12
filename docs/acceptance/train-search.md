# Train Search — Acceptance Criteria

**Approved feature:** Train search — by source station, destination station, and travel date (MVP scope item 1; SRS SRCH-01, SRCH-02).

---

## AC-SRCH-01 — List all stations

**Preconditions:**
- `stations` collection contains station records.

**Given-When-Then:**
- **Given** a client calls `GET /api/stations`.
- **When** the server queries the `stations` collection.
- **Then** all stations are returned with `code`, `name`, and `city`.

**Expected behavior:**
- HTTP 200 with `{ success: true, data: [ { _id, code, name, city } ] }`.

**Success conditions:**
- Station list returned in JSON.

**Failure and edge cases:**
- Database error → HTTP 500.

---

## AC-SRCH-02 — Search trains by source, destination, and date

**Preconditions:**
- `schedules`, `trains`, `stations`, and `seats` collections contain relevant data.
- Source station id, destination station id, and travel date are valid.

**Given-When-Then:**
- **Given** valid `source`, `dest`, and `date` query parameters where `source` != `dest`.
- **When** the server searches schedules matching the route and date.
- **Then** matching trains are returned with train number, name, departure/arrival time, fare, running days, and seat availability.

**Expected behavior:**
- HTTP 200 with `{ success: true, data: [ { _id, trainNumber, trainName, departureTime, arrivalTime, fare, runningDays, seatAvailability: { total, available, booked } } ] }`.
- If no trains match, HTTP 200 with empty array `[]`.

**Success conditions:**
- Search results include time, fare, and seat availability.
- `source` == `dest` is rejected.

**Failure and edge cases:**
- Missing or invalid `source`, `dest`, or `date` → HTTP 400.
- `source` == `dest` → HTTP 400.
- Database error → HTTP 500.
