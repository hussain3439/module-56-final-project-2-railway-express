# Admin Dashboard — Acceptance Criteria

**Approved feature:** Admin dashboard — manage users, role assignment, station management, reports (MVP scope item 7; SRS DB-03).

---

## AC-DB-AD-01 — List all users with roles

**Preconditions:**
- User is authenticated as an admin (role: admin).

**Given-When-Then:**
- **Given** an authenticated admin calls `GET /api/admin/users` with optional `role` filter.
- **When** the server queries the `users` collection.
- **Then** all users are returned with `_id`, `role`, and `createdAt`.

**Expected behavior:**
- HTTP 200 with `{ success: true, data: [ { _id, role, createdAt } ] }`.

**Success conditions:**
- User list returned with roles.
- Optional `role` filter works (`passenger`, `operator`, `admin`).

**Failure and edge cases:**
- Unauthenticated → HTTP 401.
- User is not an admin → HTTP 403.
- Database error → HTTP 500.

---

## AC-DB-AD-02 — Assign or change a user's role

**Preconditions:**
- User is authenticated as an admin.
- Target user exists.
- New role is one of: `passenger`, `operator`, `admin`.

**Given-When-Then:**
- **Given** an authenticated admin calls `PUT /api/admin/users/:id/role` with a valid `role` value.
- **When** the server updates the `role` field in the `users` collection.
- **Then** the user's role is changed to the new value.

**Expected behavior:**
- HTTP 200 with `{ success: true, data: { _id, role, updatedAt } }`.

**Success conditions:**
- Role updated to one of the three valid values.

**Failure and edge cases:**
- Invalid role value → HTTP 400.
- Unauthenticated → HTTP 401.
- User is not an admin → HTTP 403.
- User not found → HTTP 404.
- Database error → HTTP 500.

---

## AC-DB-AD-03 — Create a station

**Preconditions:**
- User is authenticated as an admin.
- Station code is unique.

**Given-When-Then:**
- **Given** an authenticated admin submits `code`, `name`, and `city`.
- **When** the server validates the fields and checks for duplicate `code`.
- **Then** a station record is created.

**Expected behavior:**
- HTTP 201 with `{ success: true, data: { _id, code, name, city, createdAt } }`.

**Success conditions:**
- Station created with unique code.

**Failure and edge cases:**
- Missing fields or duplicate `code` → HTTP 400.
- Unauthenticated → HTTP 401.
- User is not an admin → HTTP 403.
- Database error → HTTP 500.

---

## AC-DB-AD-04 — Update a station

**Preconditions:**
- User is authenticated as an admin.
- Station exists.

**Given-When-Then:**
- **Given** an authenticated admin calls `PUT /api/admin/stations/:id` with partial station fields.
- **When** the server validates the fields and checks for duplicate `code` if changed.
- **Then** the station is updated.

**Expected behavior:**
- HTTP 200 with `{ success: true, data: { _id, code, name, city, updatedAt } }`.

**Success conditions:**
- Station updated with valid fields.

**Failure and edge cases:**
- Invalid fields or duplicate `code` → HTTP 400.
- Unauthenticated → HTTP 401.
- User is not an admin → HTTP 403.
- Station not found → HTTP 404.
- Database error → HTTP 500.

---

## AC-DB-AD-05 — Delete a station

**Preconditions:**
- User is authenticated as an admin.
- Station exists.
- Station has no associated schedules.

**Given-When-Then:**
- **Given** an authenticated admin calls `DELETE /api/admin/stations/:id`.
- **When** the server checks that no schedules reference the station.
- **Then** the station is deleted.

**Expected behavior:**
- HTTP 200 with `{ success: true, message: "Station deleted successfully" }`.

**Success conditions:**
- Station deleted only when no associated schedules exist.

**Failure and edge cases:**
- Station has associated schedules → HTTP 400 (cannot delete).
- Unauthenticated → HTTP 401.
- User is not an admin → HTTP 403.
- Station not found → HTTP 404.
- Database error → HTTP 500.

---

## AC-DB-AD-06 — View booking and payment reports

**Preconditions:**
- User is authenticated as an admin.
- `bookings` and `payments` collections contain data.

**Given-When-Then:**
- **Given** an authenticated admin calls `GET /api/admin/reports` with optional `startDate` and `endDate`.
- **When** the server aggregates booking and payment statistics.
- **Then** report data is returned including total/confirmed/pending/failed bookings and total revenue.

**Expected behavior:**
- HTTP 200 with `{ success: true, data: { totalBookings, confirmedBookings, pendingBookings, failedBookings, totalRevenue, currency: "BDT" } }`.

**Success conditions:**
- Report statistics returned in BDT.
- Optional date range filtering works.

**Failure and edge cases:**
- Invalid date range → HTTP 400.
- Unauthenticated → HTTP 401.
- User is not an admin → HTTP 403.
- Database error → HTTP 500.

---

## AC-DB-AD-07 — View admin dashboard statistics

**Preconditions:**
- User is authenticated as an admin.

**Given-When-Then:**
- **Given** an authenticated admin calls `GET /api/admin/dashboard`.
- **When** the server aggregates platform-wide counts.
- **Then** dashboard statistics are returned.

**Expected behavior:**
- HTTP 200 with `{ success: true, data: { totalUsers, totalOperators, totalPassengers, totalAdmins, totalTrains, totalSchedules, totalStations } }`.

**Success conditions:**
- Dashboard stats returned for all entity types.

**Failure and edge cases:**
- Unauthenticated → HTTP 401.
- User is not an admin → HTTP 403.
- Database error → HTTP 500.
