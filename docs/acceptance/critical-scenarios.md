# Critical Scenarios — Acceptance Criteria

Critical booking and payment scenarios that must work correctly in MVP.

---

## AC-CRIT-01 — Double-booking prevention (atomic seat check)

**Preconditions:**
- Two passengers attempt to book the same seat simultaneously.
- Seat is `available` before either request.

**Given-When-Then:**
- **Given** two concurrent `POST /api/bookings` requests for the same seat on the same schedule and date.
- **When** both requests perform atomic `findOneAndUpdate` where `status = "available"`.
- **Then** only the first request succeeds (seat marked `booked`); the second fails with "seat no longer available".

**Expected behavior:**
- First request: HTTP 201, booking created, seat marked `booked`.
- Second request: HTTP 409, booking aborted, no partial changes.

**Success conditions:**
- No double-booking of the same seat.
- Atomic MongoDB `findOneAndUpdate` enforces concurrency safety.

**Failure and edge cases:**
- Both requests cannot succeed for the same seat.
- No seat locking in MVP; concurrency handled at booking time.

---

## AC-CRIT-02 — Booking confirms only after IPN validation

**Preconditions:**
- Booking exists with status `pending`.
- Payment initiated with `payments.status = "initiated"`.

**Given-When-Then:**
- **Given** a passenger is redirected from SSLCommerz to the success return URL.
- **When** the client displays a success page based on the redirect.
- **Then** the booking does **not** transition to `confirmed` until the server receives and validates the IPN webhook.

**Expected behavior:**
- Client-side return URL alone never confirms a booking.
- `bookings.status` becomes `confirmed` only after validated IPN success.
- `payments.status` becomes `success`.
- `seats.status` becomes `booked` with `seats.bookedBy = userId`.

**Success conditions:**
- No confirmation without server-side IPN validation.
- Client redirect is not trusted.

**Failure and edge cases:**
- IPN delayed → booking remains `pending`; passenger sees "Payment processing".
- IPN validation fails → `bookings.status = "failed"`, seats remain `available`, `payments.status = "failed" | "cancelled"`.

---

## AC-CRIT-03 — Seat unavailable after payment initiation (48-hour refund message)

**Preconditions:**
- Booking is `pending` and payment is initiated.
- Another passenger books the same seat before IPN confirms.

**Given-When-Then:**
- **Given** a seat is booked by another passenger after payment initiation but before IPN confirmation.
- **When** the IPN arrives for the first passenger's payment.
- **Then** the first passenger's booking is marked `failed` if the seat is no longer available, and the UI shows: "Your money will be refunded in 48 hours."

**Expected behavior:**
- Booking marked `failed` if seat became unavailable.
- Refund message displayed to passenger.
- Automatic refund execution is future work (not in MVP).

**Success conditions:**
- Passenger informed of 48-hour refund timeline.
- No automatic refund in MVP.

**Failure and edge cases:**
- IPN success but seat already booked by another → booking `failed`, seats remain `booked` by the other passenger.

---

## AC-CRIT-04 — Role-based access enforcement

**Preconditions:**
- Users with different roles exist (`passenger`, `operator`, `admin`).
- Protected routes exist for each role.

**Given-When-Then:**
- **Given** a user with role `passenger` attempts to access `/api/operator/*` or `/api/admin/*`.
- **When** Express auth middleware checks `user.role`.
- **Then** the request returns HTTP 403.

**Expected behavior:**
- Cross-role access returns 403 Forbidden.
- Operator cannot access another operator's trains/bookings (PERM-02).
- Passenger cannot access another passenger's bookings (PERM-03).

**Success conditions:**
- Role enforcement blocks unauthorized access.
- Scope filters applied to booking queries.

**Failure and edge cases:**
- Unauthenticated access → HTTP 401.
- Unauthorized role access → HTTP 403.
