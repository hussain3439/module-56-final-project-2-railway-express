# Payment (SSLCommerz IPN) — Acceptance Criteria

**Approved feature:** Payment — SSLCommerz sandbox with server-to-server IPN validation; booking confirms only after IPN (MVP scope item 4; SRS PAY-01…09; BK-03).

---

## AC-PAY-01 — Initiate SSLCommerz payment for a pending booking

**Preconditions:**
- User is authenticated as a passenger.
- Booking exists, belongs to the authenticated user, and has status `pending`.

**Given-When-Then:**
- **Given** an authenticated passenger calls `POST /api/payment/initiate` with a valid `bookingId`.
- **When** the server calls the SSLCommerz initiation API and saves a `payments` record.
- **Then** a `payments` record is created with `status = "initiated"`, `sslcommerzTransactionId`, `amount`, and `currency = "BDT"`, and a session URL is returned.

**Expected behavior:**
- HTTP 200 with `{ success: true, data: { bookingId, sessionUrl, tranId, amount, currency: "BDT" } }`.
- Client is redirected to SSLCommerz sandbox checkout.

**Success conditions:**
- Payment record created before redirect.
- Session URL returned for checkout.

**Failure and edge cases:**
- Missing `bookingId` → HTTP 400.
- Booking not in `pending` status → HTTP 400.
- Booking does not belong to passenger → HTTP 403.
- Booking not found → HTTP 404.
- Unauthenticated → HTTP 401.
- SSLCommerz API error → HTTP 500.
- Database error → HTTP 500.

---

## AC-PAY-02 — IPN validates success payment and confirms booking

**Preconditions:**
- A `payments` record exists with `status = "initiated"`.
- SSLCommerz sends a server-to-server IPN webhook to `/api/payment/ipn`.

**Given-When-Then:**
- **Given** SSLCommerz sends a valid IPN with a successful transaction.
- **When** the server validates transaction ID, amount, and status against the SSLCommerz validation API.
- **Then** `bookings.status = "confirmed"`, `payments.status = "success"`, `seats.status = "booked"`, and `seats.bookedBy = userId`.

**Expected behavior:**
- HTTP 200 to SSLCommerz (acknowledgment), with business result in response body.
- Booking status transitions to `confirmed`.

**Success conditions:**
- Booking confirmed only after server-side IPN validation.
- Seats marked `booked` with `bookedBy` set.

**Failure and edge cases:**
- Invalid IPN signature or payload → HTTP 400 (rejected before acknowledgment).
- Transaction ID or amount mismatch → HTTP 400 (rejected before acknowledgment).
- Server error during validation → HTTP 500.
- HTTP 200 always returned to SSLCommerz to acknowledge receipt (even on business logic failure).

---

## AC-PAY-03 — IPN validates fail/cancel payment and marks booking failed

**Preconditions:**
- A `payments` record exists with `status = "initiated"`.
- SSLCommerz sends an IPN for a failed or cancelled transaction.

**Given-When-Then:**
- **Given** SSLCommerz sends a valid IPN with failed or cancelled status.
- **When** the server validates the IPN payload.
- **Then** `bookings.status = "failed"`, seats remain `available`, and `payments.status = "failed" | "cancelled"`.

**Expected behavior:**
- HTTP 200 to SSLCommerz (acknowledgment).
- Booking marked `failed`; seats remain available for other passengers.

**Success conditions:**
- Failed/cancelled payment does not confirm the booking.
- Seat inventory is released (remains `available`).

**Failure and edge cases:**
- Invalid IPN signature or payload → HTTP 400.
- Transaction ID or amount mismatch → HTTP 400.
- Server error → HTTP 500.

---

## AC-PAY-04 — Client-side return URL is never trusted

**Preconditions:**
- Passenger completes or cancels payment on SSLCommerz sandbox.
- SSLCommerz redirects passenger to success/fail URL.

**Given-When-Then:**
- **Given** the passenger is redirected from SSLCommerz to the client return URL.
- **When** the client displays a success or failure page based on the redirect.
- **Then** no booking state change occurs based on the client-side redirect alone; booking confirms only after IPN validation.

**Expected behavior:**
- Client shows "Payment processing" page while awaiting IPN.
- Booking state changes only via IPN webhook.

**Success conditions:**
- No booking confirmation triggered by browser redirect.
- IPN is the single source of truth for payment outcome.

**Failure and edge cases:**
- IPN delayed → booking remains `pending`; passenger sees "Payment processing".
- IPN never arrives → booking remains `pending` (reconciliation is future work per AMB-05).

---

## AC-PAY-05 — No card data stored

**Preconditions:**
- Payment flows through SSLCommerz sandbox.

**Given-When-Then:**
- **Given** any payment-related request or response.
- **When** the server processes or logs payment data.
- **Then** no card number, CVV, or expiry is written to logs, database, or payloads.

**Expected behavior:**
- Only SSLCommerz transaction ID and result are stored in the `payments` collection.

**Success conditions:**
- Zero card data fields in database, logs, or API payloads.

**Failure and edge cases:**
- Card data accidentally logged → security violation (PAY-07, NF-06).
