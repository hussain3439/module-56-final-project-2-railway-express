# Railway Express — Use Case Specification

**Source:** `docs/project-brief.md`, `docs/requirements.md`, `docs/mvp-scope.md`, `docs/user-journey.md`, `docs/page-list.md`, `docs/requirements/srs.md`, `docs/architecture.md`, `PLANNING_AND_ARCHITECTURE.md`, `AGENTS.md`  
**Status:** Planning only. Zero code written. Zero dependencies installed.  
**Constraint:** Use case design only. No application code implementation.  
**Scope:** Approved MVP features only (9 features per `docs/mvp-scope.md`). Exclusions are not covered.

---

## Legend

| Symbol | Meaning |
|--------|---------|
| UC-ID | Unique use case identifier |
| Actor | Primary actor initiating the use case |
| Supporting Actor | System or external service that participates |
| REQ | Related requirement ID from `docs/requirements/srs.md` |

---

## 1. Use Case Summary

| UC-ID | Use Case Name | Primary Actor | Role |
|-------|---------------|---------------|------|
| UC-01 | Register User | Unregistered User | Public |
| UC-02 | Sign In | Registered User | Public |
| UC-03 | Sign In with Google | Registered User | Public |
| UC-04 | Sign Out | Authenticated User | Any |
| UC-05 | List Stations | Public User | Public |
| UC-06 | Search Trains | Public User | Public |
| UC-07 | View Seat Map | Public User | Public |
| UC-08 | Create Booking | Passenger | Passenger |
| UC-09 | Initiate Payment | Passenger | Passenger |
| UC-10 | Receive IPN (Payment Verification) | SSLCommerz Server | System |
| UC-11 | View Own Bookings | Passenger | Passenger |
| UC-12 | View Booking Detail | Passenger | Passenger |
| UC-13 | View Own Profile | Authenticated User | Any |
| UC-14 | Create Train | Operator | Operator |
| UC-15 | Update Train | Operator | Operator |
| UC-16 | Create Schedule | Operator | Operator |
| UC-17 | Update Schedule | Operator | Operator |
| UC-18 | View Operator Bookings | Operator | Operator |
| UC-19 | List Users | Admin | Admin |
| UC-20 | Change User Role | Admin | Admin |
| UC-21 | Create Station | Admin | Admin |
| UC-22 | Update Station | Admin | Admin |
| UC-23 | Delete Station | Admin | Admin |
| UC-24 | View Reports | Admin | Admin |
| UC-25 | View Admin Dashboard | Admin | Admin |

**Total: 25 use cases**

---

## 2. Authentication Use Cases

### UC-01 — Register User

**Use Case ID:** UC-01  
**Use Case Name:** Register User  
**Primary Actor:** Unregistered User  
**Supporting Actors:** BetterAuth (authentication provider), System (users collection)  
**Goal:** Create a new user account with email/password via BetterAuth.  
**Description:** An unregistered user submits email, password, and optional name. BetterAuth validates and creates the user record. The system creates a corresponding `users` collection document with only the `role` field linked to the BetterAuth user id.

**Preconditions:**
- BetterAuth is configured and reachable.
- The email is not already registered in BetterAuth.

**Trigger:** User submits the registration form on `/auth/register`.

**Main Success Flow:**
1. User navigates to `/auth/register`.
2. User enters email (valid format), password (min 6 chars), and optional name.
3. User submits the registration form.
4. BetterAuth validates the email format and password strength.
5. BetterAuth checks for duplicate email.
6. BetterAuth creates the user record (owns email, passwordHash, session).
7. System creates a `users` collection document with `_id` (linked to BetterAuth user id) and `role` (default: `passenger`).
8. BetterAuth issues a session (JWT or cookie).
9. System redirects user to role-based dashboard.

**Alternative Flows:**
- AF-01: Email already exists → BetterAuth returns validation error; system displays "Email already exists"; user remains on registration page.
- AF-02: Invalid email format → BetterAuth returns validation error; system displays error; user remains on registration page.
- AF-03: Weak password (less than 6 chars) → BetterAuth returns validation error; system displays error; user remains on registration page.

**Exception and Failure Flows:**
- EF-01: BetterAuth server error → System returns HTTP 500; user sees generic error message.

**Postconditions:**
- User account exists in BetterAuth.
- `users` collection document exists with `_id` and `role`.
- User is authenticated with an active session.

**Related Requirements:**
- AUTH-01, AUTH-06, NF-09

---

### UC-02 — Sign In

**Use Case ID:** UC-02  
**Use Case Name:** Sign In  
**Primary Actor:** Registered User  
**Supporting Actors:** BetterAuth  
**Goal:** Authenticate a user with email and password via BetterAuth.  
**Description:** A registered user submits email and password. BetterAuth validates credentials and issues a session.

**Preconditions:**
- User is registered in BetterAuth.
- User has a valid email and password.

**Trigger:** User submits the sign-in form on `/auth/login`.

**Main Success Flow:**
1. User navigates to `/auth/login`.
2. User enters email and password.
3. User submits the sign-in form.
4. BetterAuth validates the credentials.
5. BetterAuth issues a session (JWT or cookie).
6. System reads the user's `role` from the `users` collection.
7. System redirects user to role-based dashboard:
   - Passenger → `/dashboard/passenger`
   - Operator → `/dashboard/operator`
   - Admin → `/dashboard/admin`

**Alternative Flows:**
- AF-01: Invalid email or password → BetterAuth returns HTTP 401; system displays "Invalid email or password"; user remains on login page.
- AF-02: Missing fields → System displays validation error; user remains on login page.

**Exception and Failure Flows:**
- EF-01: BetterAuth server error → System returns HTTP 500.

**Postconditions:**
- User has an active session (JWT or cookie).
- User is redirected to the appropriate role-based dashboard.

**Related Requirements:**
- AUTH-02, AUTH-05, NF-09

---

### UC-03 — Sign In with Google

**Use Case ID:** UC-03  
**Use Case Name:** Sign In with Google  
**Primary Actor:** Registered User  
**Supporting Actors:** BetterAuth, Google OAuth  
**Goal:** Authenticate a user via Google OAuth through BetterAuth.  
**Description:** A user selects Google sign-in. BetterAuth handles the OAuth callback and creates or links a user record.

**Preconditions:**
- Google OAuth is configured in BetterAuth.
- User has a Google account.

**Trigger:** User selects Google sign-in on `/auth/login` or `/auth/register`.

**Main Success Flow:**
1. User clicks "Sign in with Google".
2. System redirects user to Google OAuth consent screen.
3. User authenticates with Google and grants permission.
4. Google redirects to BetterAuth callback (`/auth/callback/google`) with authorization code.
5. BetterAuth exchanges code for user profile.
6. BetterAuth creates or links a user record.
7. BetterAuth issues a session (JWT or cookie).
8. System reads the user's `role` from the `users` collection.
9. System redirects user to role-based dashboard.

**Alternative Flows:**
- AF-01: Google OAuth cancelled or failed → BetterAuth returns error; system redirects to `/auth/login?error=oauth_failed`.
- AF-02: Invalid authorization code → BetterAuth returns error; user remains on login page.

**Exception and Failure Flows:**
- EF-01: BetterAuth or Google server error → System returns HTTP 500.

**Postconditions:**
- User has an active session.
- User is redirected to role-based dashboard.

**Related Requirements:**
- AUTH-03, NF-09

---

### UC-04 — Sign Out

**Use Case ID:** UC-04  
**Use Case Name:** Sign Out  
**Primary Actor:** Authenticated User  
**Supporting Actors:** BetterAuth  
**Goal:** Invalidate the user's session.  
**Description:** An authenticated user signs out. BetterAuth invalidates the session. Subsequent requests to protected routes require re-authentication.

**Preconditions:**
- User has an active session.

**Trigger:** User initiates sign-out (via UI or `POST /auth/signout`).

**Main Success Flow:**
1. User triggers sign-out.
2. System calls `POST /auth/signout`.
3. BetterAuth invalidates the session.
4. System returns HTTP 200 with success message.
5. System redirects user to login page.

**Alternative Flows:**
- AF-01: Invalid or missing session → System returns HTTP 401.

**Exception and Failure Flows:**
- EF-01: BetterAuth server error → System returns HTTP 500.

**Postconditions:**
- Session is invalidated.
- Protected routes are inaccessible without re-authentication.

**Related Requirements:**
- AUTH-04, AUTH-05

---

### UC-13 — View Own Profile

**Use Case ID:** UC-13  
**Use Case Name:** View Own Profile  
**Primary Actor:** Authenticated User  
**Supporting Actors:** BetterAuth (profile data), System (users collection)  
**Goal:** View the authenticated user's profile information.  
**Description:** Any authenticated user can view their profile, which includes role (from system) and email/name (from BetterAuth).

**Preconditions:**
- User is authenticated with a valid session.
- `users` collection contains a document for the user.

**Trigger:** User navigates to `/dashboard/passenger/profile` (or equivalent profile page for any role).

**Main Success Flow:**
1. User requests profile page.
2. System validates the session.
3. System retrieves `role` from the `users` collection.
4. System retrieves `email` and `name` from BetterAuth.
5. System returns profile data: `_id`, `role`, `email`, `name`, `createdAt`.

**Alternative Flows:** None.

**Exception and Failure Flows:**
- EF-01: Unauthenticated → System returns HTTP 401 or redirects to login.
- EF-02: Database error → System returns HTTP 500.

**Postconditions:**
- User views their profile information.

**Related Requirements:**
- US-06, AUTH-05

---

## 3. Public Use Cases (Train Search & Seat Map)

### UC-05 — List Stations

**Use Case ID:** UC-05  
**Use Case Name:** List Stations  
**Primary Actor:** Public User  
**Supporting Actors:** System (stations collection)  
**Goal:** Retrieve all railway stations.  
**Description:** A public user requests the list of all stations with code, name, and city. No authentication required.

**Preconditions:**
- `stations` collection contains station records.

**Trigger:** User calls `GET /api/stations`.

**Main Success Flow:**
1. System receives `GET /api/stations` request.
2. System queries the `stations` collection.
3. System returns all stations with `_id`, `code`, `name`, `city`.

**Alternative Flows:** None.

**Exception and Failure Flows:**
- EF-01: Database error → System returns HTTP 500.

**Postconditions:**
- Public user receives the station list.

**Related Requirements:**
- SRCH-02

---

### UC-06 — Search Trains

**Use Case ID:** UC-06  
**Use Case Name:** Search Trains  
**Primary Actor:** Public User  
**Supporting Actors:** System (schedules, trains, stations, seats collections)  
**Goal:** Search for trains by source station, destination station, and travel date.  
**Description:** A public user submits source, destination, and date. The system returns matching schedules with train details, fare, times, running days, and seat availability.

**Preconditions:**
- `schedules`, `trains`, `stations`, and `seats` collections contain relevant data.
- Source station id and destination station id are valid and different.
- Travel date is valid (YYYY-MM-DD).

**Trigger:** User submits search form on `/` with source, destination, and date.

**Main Success Flow:**
1. User enters source station, destination station, and travel date.
2. User submits the search form.
3. System validates that source != dest and all parameters are present.
4. System queries `schedules` matching source, destination, and date.
5. For each schedule, system retrieves train details (number, name, departure/arrival time, fare, running days).
6. System computes seat availability (total, available, booked) from the `seats` collection.
7. System returns matching trains with time, fare, and seat availability.
8. If no trains match, system returns an empty array.

**Alternative Flows:**
- AF-01: No trains found for the criteria → System returns HTTP 200 with empty array `[]`.
- AF-02: Source equals destination → System returns HTTP 400 validation error.

**Exception and Failure Flows:**
- EF-01: Missing or invalid source, dest, or date → System returns HTTP 400.
- EF-02: Database error → System returns HTTP 500.

**Postconditions:**
- Public user receives search results or empty array.

**Related Requirements:**
- SRCH-01, US-01

---

### UC-07 — View Seat Map

**Use Case ID:** UC-07  
**Use Case Name:** View Seat Map  
**Primary Actor:** Public User  
**Supporting Actors:** System (seats collection)  
**Goal:** View seat availability for a specific schedule and travel date.  
**Description:** A public user requests the seat map for a schedule on a given date. The system returns each seat with status `available` or `booked`. No temporary seat lock is applied.

**Preconditions:**
- Schedule id is valid.
- `seats` collection contains seat documents for the schedule and travel date.

**Trigger:** User navigates to `/trains/[id]` with a date parameter, or calls `GET /api/trains/:id/seats?date=`.

**Main Success Flow:**
1. User requests seat map for schedule id and travel date.
2. System validates that the date parameter is present.
3. System queries `seats` where `scheduleId` = id and `travelDate` = date.
4. System returns each seat with `_id`, `coachId`, `seatNo`, `status` (`available` or `booked`), and `bookedBy` (null if available, userId if booked).

**Alternative Flows:** None.

**Exception and Failure Flows:**
- EF-01: Missing `date` query parameter → System returns HTTP 400.
- EF-02: Schedule not found or no seats for that date → System returns HTTP 404.
- EF-03: Database error → System returns HTTP 500.

**Postconditions:**
- Public user receives the seat map with available/booked status per seat.

**Related Requirements:**
- SEAT-01, US-02

---

## 4. Passenger Use Cases (Booking & Payment)

### UC-08 — Create Booking

**Use Case ID:** UC-08  
**Use Case Name:** Create Booking  
**Primary Actor:** Passenger  
**Supporting Actors:** System (seats, bookings collections)  
**Goal:** Create a new booking with atomic seat availability check.  
**Description:** A passenger submits booking details (schedule, date, passenger name, phone, seats). The system performs an atomic check on each selected seat. If all seats are available, they are marked `booked` and a `bookings` record is created with status `pending` and a unique PNR.

**Preconditions:**
- User is authenticated as a passenger (role: `passenger`).
- Schedule exists and is active.
- Seats exist for the schedule + travel date and are `available`.
- Passenger name and phone are provided.
- At least one seat is selected.

**Trigger:** Passenger submits booking form after selecting available seat(s).

**Main Success Flow:**
1. Passenger submits `scheduleId`, `travelDate`, `passengerName`, `passengerPhone`, and `seats` array.
2. System validates all required fields are present.
3. System validates that at least one seat is selected.
4. System performs atomic `findOneAndUpdate` on each selected seat where `status = "available"`.
5. If all seats are successfully marked `booked` with `bookedBy` = userId:
   a. System generates a unique `pnr`.
   b. System creates a `bookings` record with status `pending`, linked seats, and fare.
6. System returns HTTP 201 with booking details including `pnr`, `status: "pending"`, and `paymentRequired: true`.

**Alternative Flows:**
- AF-01: One or more seats already `booked` (atomic check failed) → System aborts entire booking, no partial changes, returns HTTP 409 "seat no longer available".
- AF-02: No seats provided → System returns HTTP 400.
- AF-03: Missing required fields → System returns HTTP 400.

**Exception and Failure Flows:**
- EF-01: Schedule not found → System returns HTTP 404.
- EF-02: Unauthenticated → System returns HTTP 401.
- EF-03: Database error → System returns HTTP 500.

**Postconditions:**
- `bookings` record exists with status `pending` and unique `pnr`.
- Selected seats are marked `booked` with `bookedBy` = passenger userId.
- Payment is required to confirm the booking.

**Related Requirements:**
- BK-01, BK-02, BK-04, SEAT-02, BR-03, US-03, PERM-03

---

### UC-09 — Initiate Payment

**Use Case ID:** UC-09  
**Use Case Name:** Initiate Payment  
**Primary Actor:** Passenger  
**Supporting Actors:** System (bookings, payments collections), SSLCommerz Sandbox  
**Goal:** Initiate an SSLCommerz payment session for a pending booking.  
**Description:** A passenger initiates payment for a pending booking. The system calls the SSLCommerz initiation API, saves a `payments` record with status `initiated`, and returns a session URL for checkout.

**Preconditions:**
- User is authenticated as a passenger.
- Booking exists, belongs to the authenticated passenger, and has status `pending`.

**Trigger:** Passenger initiates payment for a pending booking.

**Main Success Flow:**
1. Passenger calls `POST /api/payment/initiate` with `bookingId`.
2. System validates that `bookingId` is present.
3. System verifies the booking exists and belongs to the authenticated passenger.
4. System verifies the booking status is `pending`.
5. System calls SSLCommerz initiation API.
6. SSLCommerz returns session URL and transaction ID (`tran_id`).
7. System creates a `payments` record with `status = "initiated"`, `sslcommerzTransactionId`, `amount`, and `currency = "BDT"`.
8. System returns session URL, transaction ID, amount, and currency.

**Alternative Flows:**
- AF-01: Missing `bookingId` → System returns HTTP 400.
- AF-02: Booking not in `pending` status → System returns HTTP 400.
- AF-03: Booking does not belong to passenger → System returns HTTP 403.

**Exception and Failure Flows:**
- EF-01: Booking not found → System returns HTTP 404.
- EF-02: Unauthenticated → System returns HTTP 401.
- EF-03: SSLCommerz API error → System returns HTTP 500.
- EF-04: Database error → System returns HTTP 500.

**Postconditions:**
- `payments` record exists with status `initiated`.
- Passenger receives a session URL to redirect to SSLCommerz sandbox checkout.

**Related Requirements:**
- PAY-01, PAY-02, PAY-07, US-04

---

### UC-10 — Receive IPN (Payment Verification)

**Use Case ID:** UC-10  
**Use Case Name:** Receive IPN (Payment Verification)  
**Primary Actor:** SSLCommerz Server  
**Supporting Actors:** System (bookings, payments, seats collections), SSLCommerz Validation API  
**Goal:** Receive and validate SSLCommerz IPN webhook to confirm or fail a booking.  
**Description:** SSLCommerz sends a server-to-server IPN webhook. The system validates the transaction ID, amount, and status against the SSLCommerz validation API. Booking confirms only after validated IPN success. Client-side return URL is never trusted.

**Preconditions:**
- A `payments` record exists with `status = "initiated"`.
- SSLCommerz sends an IPN webhook to `/api/payment/ipn`.

**Trigger:** SSLCommerz sends a server-to-server IPN POST request.

**Main Success Flow:**
1. System receives IPN webhook from SSLCommerz.
2. System validates the IPN signature and payload.
3. System validates transaction ID, amount, and status against SSLCommerz validation API.
4. If validation succeeds and status is success:
   a. System sets `bookings.status = "confirmed"`.
   b. System sets `payments.status = "success"`.
   c. System sets `seats.status = "booked"` and `seats.bookedBy = userId`.
   d. System returns HTTP 200 to SSLCommerz (acknowledgment).
5. If validation fails or status is fail/cancel:
   a. System sets `bookings.status = "failed"`.
   b. System sets `payments.status = "failed"` or `"cancelled"`.
   c. Seats remain `available`.
   d. System returns HTTP 200 to SSLCommerz (acknowledgment).

**Alternative Flows:**
- AF-01: Invalid IPN signature or payload → System returns HTTP 400 (rejected before acknowledgment).
- AF-02: Transaction ID or amount mismatch → System returns HTTP 400 (rejected before acknowledgment).

**Exception and Failure Flows:**
- EF-01: Server error during validation → System returns HTTP 500.
- EF-02: HTTP 200 is always returned to SSLCommerz to acknowledge receipt, even on business logic failure.

**Postconditions:**
- Booking status transitions to `confirmed` (on valid success IPN) or `failed` (on fail/cancel IPN).
- Payment status reflects the outcome.
- Seat status reflects the outcome (`booked` on success, remains `available` on fail/cancel).
- Booking confirmation is gated on server-side IPN validation only.

**Related Requirements:**
- PAY-03, PAY-04, PAY-05, PAY-06, PAY-07, PAY-08, BK-03, BR-02, NF-07

---

### UC-11 — View Own Bookings

**Use Case ID:** UC-11  
**Use Case Name:** View Own Bookings  
**Primary Actor:** Passenger  
**Supporting Actors:** System (bookings collection)  
**Goal:** List all bookings for the authenticated passenger.  
**Description:** A passenger views their own bookings, optionally filtered by status. Only bookings where `userId` matches the authenticated user are returned (PERM-03).

**Preconditions:**
- User is authenticated as a passenger.
- `bookings` collection contains records for the user.

**Trigger:** Passenger navigates to `/dashboard/passenger/bookings` or calls `GET /api/bookings`.

**Main Success Flow:**
1. Passenger requests their bookings list.
2. System validates the session.
3. System queries `bookings` where `userId` matches the session user.
4. If `status` filter is provided, system filters by that status (`pending`, `confirmed`, or `failed`).
5. System returns the filtered list of bookings.

**Alternative Flows:** None.

**Exception and Failure Flows:**
- EF-01: Unauthenticated → System returns HTTP 401.
- EF-02: Database error → System returns HTTP 500.

**Postconditions:**
- Passenger views only their own bookings.

**Related Requirements:**
- DB-01, PERM-03, US-05

---

### UC-12 — View Booking Detail

**Use Case ID:** UC-12  
**Use Case Name:** View Booking Detail  
**Primary Actor:** Passenger  
**Supporting Actors:** System (bookings collection)  
**Goal:** View details of a specific booking.  
**Description:** A passenger requests details of a booking by id. The system returns the booking only if it belongs to the authenticated passenger (PERM-03).

**Preconditions:**
- User is authenticated as a passenger.
- Booking exists and `userId` matches the authenticated user.

**Trigger:** Passenger navigates to `/dashboard/passenger/bookings/[id]` or calls `GET /api/bookings/:id`.

**Main Success Flow:**
1. Passenger requests booking detail by id.
2. System validates the session.
3. System verifies the booking exists.
4. System verifies the booking `userId` matches the session user.
5. System returns full booking details including `pnr`, `scheduleId`, `travelDate`, `passengerName`, `passengerPhone`, `seats`, `fare`, `status`, `paymentId`, `paidAt`, `createdAt`, `updatedAt`.

**Alternative Flows:** None.

**Exception and Failure Flows:**
- EF-01: Unauthenticated → System returns HTTP 401.
- EF-02: Booking does not belong to passenger → System returns HTTP 403.
- EF-03: Booking not found → System returns HTTP 404.
- EF-04: Database error → System returns HTTP 500.

**Postconditions:**
- Passenger views the booking detail.

**Related Requirements:**
- DB-01, PERM-03

---

## 5. Operator Use Cases (Train & Schedule Management)

### UC-14 — Create Train

**Use Case ID:** UC-14  
**Use Case Name:** Create Train  
**Primary Actor:** Operator  
**Supporting Actors:** System (trains collection)  
**Goal:** Create a new train with coach/seat layout.  
**Description:** An operator submits train number, name, and coach layout. The system validates uniqueness of train number and creates a train record with `operatorId` set to the authenticated operator.

**Preconditions:**
- User is authenticated as an operator (role: `operator`).
- Train number is unique.

**Trigger:** Operator submits train creation form on `/dashboard/operator/trains`.

**Main Success Flow:**
1. Operator enters train number, name, and coach layout (array of coaches with `coachId`, `type`, and seats).
2. Operator submits the form.
3. System validates all required fields are present.
4. System validates coach layout structure (coachId, type: AC/Non-AC/Shovon, seats with seatNo and type: window/aisle/middle).
5. System checks for duplicate `trainNumber`.
6. System creates a train record with `operatorId` = authenticated user's id.
7. System returns the created train.

**Alternative Flows:**
- AF-01: Missing fields or invalid coach layout → System returns HTTP 400.
- AF-02: Duplicate `trainNumber` → System returns HTTP 400.

**Exception and Failure Flows:**
- EF-01: Unauthenticated → System returns HTTP 401.
- EF-02: User is not an operator → System returns HTTP 403.
- EF-03: Database error → System returns HTTP 500.

**Postconditions:**
- Train record exists with `operatorId` = authenticated operator.
- `trainNumber` is unique.

**Related Requirements:**
- DB-02, US-07, PERM-01

---

### UC-15 — Update Train

**Use Case ID:** UC-15  
**Use Case Name:** Update Train  
**Primary Actor:** Operator  
**Supporting Actors:** System (trains collection)  
**Goal:** Update an existing train owned by the operator.  
**Description:** An operator updates a train's details. The system verifies the train belongs to the operator before allowing updates.

**Preconditions:**
- User is authenticated as an operator.
- Train exists and `operatorId` matches the authenticated user.

**Trigger:** Operator submits train update form on `/dashboard/operator/trains/[id]`.

**Main Success Flow:**
1. Operator selects a train to edit.
2. Operator submits updated fields (partial update allowed).
3. System validates the train id exists.
4. System verifies the train's `operatorId` matches the session user.
5. System updates the train with the provided fields.
6. System returns the updated train.

**Alternative Flows:**
- AF-01: Invalid fields → System returns HTTP 400.

**Exception and Failure Flows:**
- EF-01: Unauthenticated → System returns HTTP 401.
- EF-02: Train does not belong to operator → System returns HTTP 403.
- EF-03: Train not found → System returns HTTP 404.
- EF-04: Database error → System returns HTTP 500.

**Postconditions:**
- Train record is updated.

**Related Requirements:**
- DB-02, US-07, PERM-01

---

### UC-16 — Create Schedule

**Use Case ID:** UC-16  
**Use Case Name:** Create Schedule  
**Primary Actor:** Operator  
**Supporting Actors:** System (schedules, trains, stations collections)  
**Goal:** Create a new train schedule with route, times, running days, and fare.  
**Description:** An operator submits schedule details linked to their train. The system validates that source and destination stations are different, fare is non-negative, and the train belongs to the operator.

**Preconditions:**
- User is authenticated as an operator.
- Train exists and `operatorId` matches the authenticated user.
- Source and destination stations exist and are different.

**Trigger:** Operator submits schedule creation form on `/dashboard/operator/schedules`.

**Main Success Flow:**
1. Operator enters train id, source station, destination station, departure/arrival times, running days, and fare.
2. Operator submits the form.
3. System validates all required fields are present.
4. System validates `sourceStationId` != `destStationId`.
5. System validates time format (HH:mm).
6. System validates fare >= 0.
7. System verifies the train belongs to the operator.
8. System verifies source and destination stations exist.
9. System creates a schedule record with `isActive = true`.
10. System returns the created schedule.

**Alternative Flows:**
- AF-01: Missing fields, source == dest, invalid time format, or negative fare → System returns HTTP 400.

**Exception and Failure Flows:**
- EF-01: Unauthenticated → System returns HTTP 401.
- EF-02: Train does not belong to operator → System returns HTTP 403.
- EF-03: Train or station not found → System returns HTTP 404.
- EF-04: Database error → System returns HTTP 500.

**Postconditions:**
- Schedule record exists linked to the operator's train.
- `isActive` is `true`.

**Related Requirements:**
- DB-02, US-08, PERM-01

---

### UC-17 — Update Schedule

**Use Case ID:** UC-17  
**Use Case Name:** Update Schedule  
**Primary Actor:** Operator  
**Supporting Actors:** System (schedules, trains collections)  
**Goal:** Update an existing schedule (fares, times, active status).  
**Description:** An operator updates a schedule. The system verifies the schedule's train belongs to the operator before allowing updates.

**Preconditions:**
- User is authenticated as an operator.
- Schedule exists and its train's `operatorId` matches the authenticated user.

**Trigger:** Operator submits schedule update form on `/dashboard/operator/schedules/[id]`.

**Main Success Flow:**
1. Operator selects a schedule to edit.
2. Operator submits updated fields (partial update allowed).
3. System validates the schedule id exists.
4. System verifies the schedule's train `operatorId` matches the session user.
5. System updates the schedule with the provided fields.
6. System returns the updated schedule.

**Alternative Flows:**
- AF-01: Invalid fields → System returns HTTP 400.

**Exception and Failure Flows:**
- EF-01: Unauthenticated → System returns HTTP 401.
- EF-02: Schedule's train does not belong to operator → System returns HTTP 403.
- EF-03: Schedule not found → System returns HTTP 404.
- EF-04: Database error → System returns HTTP 500.

**Postconditions:**
- Schedule record is updated.

**Related Requirements:**
- DB-02, US-08, PERM-01

---

### UC-18 — View Operator Bookings

**Use Case ID:** UC-18  
**Use Case Name:** View Operator Bookings  
**Primary Actor:** Operator  
**Supporting Actors:** System (bookings, schedules, trains collections)  
**Goal:** List all bookings for trains operated by the authenticated operator.  
**Description:** An operator views bookings linked to schedules where `trainId.operatorId` matches the session user. Optional filters by status and train id (PERM-02).

**Preconditions:**
- User is authenticated as an operator.
- Bookings exist for the operator's trains.

**Trigger:** Operator navigates to `/dashboard/operator/bookings` or calls `GET /api/operator/bookings`.

**Main Success Flow:**
1. Operator requests their bookings list.
2. System validates the session.
3. System queries bookings linked to schedules where `trainId.operatorId` matches the session user.
4. If `status` filter is provided, system filters by that status.
5. If `trainId` filter is provided, system filters by that train.
6. System returns the filtered list of bookings.

**Alternative Flows:** None.

**Exception and Failure Flows:**
- EF-01: Unauthenticated → System returns HTTP 401.
- EF-02: User is not an operator → System returns HTTP 403.
- EF-03: Database error → System returns HTTP 500.

**Postconditions:**
- Operator views bookings for their own trains only.

**Related Requirements:**
- DB-02, PERM-02, US-09

---

## 6. Admin Use Cases (User, Station, Reports Management)

### UC-19 — List Users

**Use Case ID:** UC-19  
**Use Case Name:** List Users  
**Primary Actor:** Admin  
**Supporting Actors:** System (users collection)  
**Goal:** List all users with their roles.  
**Description:** An admin retrieves all user records with `_id`, `role`, and `createdAt`. Optional filter by role.

**Preconditions:**
- User is authenticated as an admin (role: `admin`).

**Trigger:** Admin navigates to `/dashboard/admin/users` or calls `GET /api/admin/users`.

**Main Success Flow:**
1. Admin requests the users list.
2. System validates the session.
3. System queries the `users` collection.
4. If `role` filter is provided, system filters by that role.
5. System returns all users with `_id`, `role`, `createdAt`.

**Alternative Flows:** None.

**Exception and Failure Flows:**
- EF-01: Unauthenticated → System returns HTTP 401.
- EF-02: User is not an admin → System returns HTTP 403.
- EF-03: Database error → System returns HTTP 500.

**Postconditions:**
- Admin views all users with their roles.

**Related Requirements:**
- DB-03, US-10, PERM-01

---

### UC-20 — Change User Role

**Use Case ID:** UC-20  
**Use Case Name:** Change User Role  
**Primary Actor:** Admin  
**Supporting Actors:** System (users collection)  
**Goal:** Assign or change a user's role.  
**Description:** An admin updates the `role` field of a user in the `users` collection. The new role must be one of: `passenger`, `operator`, `admin`.

**Preconditions:**
- User is authenticated as an admin.
- Target user exists.
- New role is one of: `passenger`, `operator`, `admin`.

**Trigger:** Admin submits role change on `/dashboard/admin/users/[id]`.

**Main Success Flow:**
1. Admin selects a user and chooses a new role.
2. Admin submits the role change.
3. System validates the role value is valid.
4. System verifies the target user exists.
5. System updates the user's `role` field.
6. System returns the updated user record.

**Alternative Flows:**
- AF-01: Invalid role value → System returns HTTP 400.

**Exception and Failure Flows:**
- EF-01: Unauthenticated → System returns HTTP 401.
- EF-02: User is not an admin → System returns HTTP 403.
- EF-03: Target user not found → System returns HTTP 404.
- EF-04: Database error → System returns HTTP 500.

**Postconditions:**
- User's `role` is updated in the `users` collection.

**Related Requirements:**
- DB-03, US-11, PERM-01

---

### UC-21 — Create Station

**Use Case ID:** UC-21  
**Use Case Name:** Create Station  
**Primary Actor:** Admin  
**Supporting Actors:** System (stations collection)  
**Goal:** Create a new railway station.  
**Description:** An admin submits station code, name, and city. The system validates uniqueness of the station code and creates the station record.

**Preconditions:**
- User is authenticated as an admin.
- Station code is unique.

**Trigger:** Admin submits station creation form on `/dashboard/admin/stations`.

**Main Success Flow:**
1. Admin enters station code, name, and city.
2. Admin submits the form.
3. System validates all required fields are present.
4. System checks for duplicate `code`.
5. System creates a station record.
6. System returns the created station.

**Alternative Flows:**
- AF-01: Missing fields or duplicate `code` → System returns HTTP 400.

**Exception and Failure Flows:**
- EF-01: Unauthenticated → System returns HTTP 401.
- EF-02: User is not an admin → System returns HTTP 403.
- EF-03: Database error → System returns HTTP 500.

**Postconditions:**
- Station record exists with unique `code`.

**Related Requirements:**
- DB-03, US-12

---

### UC-22 — Update Station

**Use Case ID:** UC-22  
**Use Case Name:** Update Station  
**Primary Actor:** Admin  
**Supporting Actors:** System (stations collection)  
**Goal:** Update an existing station.  
**Description:** An admin updates a station's details. The system validates fields and checks for duplicate code if changed.

**Preconditions:**
- User is authenticated as an admin.
- Station exists.

**Trigger:** Admin submits station update form on `/dashboard/admin/stations/[id]`.

**Main Success Flow:**
1. Admin selects a station to edit.
2. Admin submits updated fields (partial update allowed).
3. System validates the station id exists.
4. System validates fields and checks for duplicate `code` if changed.
5. System updates the station.
6. System returns the updated station.

**Alternative Flows:**
- AF-01: Invalid fields or duplicate `code` → System returns HTTP 400.

**Exception and Failure Flows:**
- EF-01: Unauthenticated → System returns HTTP 401.
- EF-02: User is not an admin → System returns HTTP 403.
- EF-03: Station not found → System returns HTTP 404.
- EF-04: Database error → System returns HTTP 500.

**Postconditions:**
- Station record is updated.

**Related Requirements:**
- DB-03, US-12

---

### UC-23 — Delete Station

**Use Case ID:** UC-23  
**Use Case Name:** Delete Station  
**Primary Actor:** Admin  
**Supporting Actors:** System (stations, schedules collections)  
**Goal:** Delete a station.  
**Description:** An admin deletes a station only if it has no associated schedules.

**Preconditions:**
- User is authenticated as an admin.
- Station exists.
- Station has no associated schedules.

**Trigger:** Admin deletes a station on `/dashboard/admin/stations/[id]`.

**Main Success Flow:**
1. Admin requests deletion of a station by id.
2. System validates the station id exists.
3. System checks that no schedules reference the station.
4. System deletes the station.
5. System returns success message.

**Alternative Flows:**
- AF-01: Station has associated schedules → System returns HTTP 400 "cannot delete".

**Exception and Failure Flows:**
- EF-01: Unauthenticated → System returns HTTP 401.
- EF-02: User is not an admin → System returns HTTP 403.
- EF-03: Station not found → System returns HTTP 404.
- EF-04: Database error → System returns HTTP 500.

**Postconditions:**
- Station is deleted (only if no associated schedules).

**Related Requirements:**
- DB-03, US-12

---

### UC-24 — View Reports

**Use Case ID:** UC-24  
**Use Case Name:** View Reports  
**Primary Actor:** Admin  
**Supporting Actors:** System (bookings, payments collections)  
**Goal:** View booking and payment reports.  
**Description:** An admin retrieves aggregated booking and payment statistics, optionally filtered by date range.

**Preconditions:**
- User is authenticated as an admin.
- `bookings` and `payments` collections contain data.

**Trigger:** Admin navigates to `/dashboard/admin/reports` or calls `GET /api/admin/reports`.

**Main Success Flow:**
1. Admin requests reports.
2. System validates the session.
3. System aggregates booking statistics: total, confirmed, pending, failed.
4. System aggregates payment statistics: total revenue in BDT.
5. If `startDate` and `endDate` are provided, system filters by date range.
6. System returns the report data.

**Alternative Flows:**
- AF-01: Invalid date range → System returns HTTP 400.

**Exception and Failure Flows:**
- EF-01: Unauthenticated → System returns HTTP 401.
- EF-02: User is not an admin → System returns HTTP 403.
- EF-03: Database error → System returns HTTP 500.

**Postconditions:**
- Admin views booking and payment reports.

**Related Requirements:**
- DB-03, US-13

---

### UC-25 — View Admin Dashboard

**Use Case ID:** UC-25  
**Use Case Name:** View Admin Dashboard  
**Primary Actor:** Admin  
**Supporting Actors:** System (users, trains, schedules, stations collections)  
**Goal:** View admin dashboard statistics.  
**Description:** An admin retrieves platform-wide counts: total users, operators, passengers, admins, trains, schedules, stations.

**Preconditions:**
- User is authenticated as an admin.

**Trigger:** Admin navigates to `/dashboard/admin` or calls `GET /api/admin/dashboard`.

**Main Success Flow:**
1. Admin requests dashboard statistics.
2. System validates the session.
3. System aggregates counts from respective collections.
4. System returns dashboard data: `totalUsers`, `totalOperators`, `totalPassengers`, `totalAdmins`, `totalTrains`, `totalSchedules`, `totalStations`.

**Alternative Flows:** None.

**Exception and Failure Flows:**
- EF-01: Unauthenticated → System returns HTTP 401.
- EF-02: User is not an admin → System returns HTTP 403.
- EF-03: Database error → System returns HTTP 500.

**Postconditions:**
- Admin views platform dashboard statistics.

**Related Requirements:**
- DB-03, US-13

---

## 7. Missing Decisions and Assumptions

The following items are **not resolved** in the approved source documents. They are flagged here instead of being assumed:

| ID | Missing Decision / Assumption | Impact on Use Cases |
|----|------------------------------|---------------------|
| MDA-01 | Will Express run as Vercel API functions or a separate Node service on Vercel? | Affects URL prefix and route registration for all use cases. |
| MDA-02 | Are there specific train number or station code formats? | Affects validation in UC-14, UC-15, UC-21, UC-22. |
| MDA-03 | Should operator-created schedules require admin approval before appearing in search? | Affects schedule visibility in UC-06 and UC-16. |
| MDA-04 | Is there a limit on how many seats a passenger can book at once? | Affects booking validation in UC-08. |
| MDA-05 | What happens to a `pending` booking if IPN never arrives? | Affects postconditions of UC-09 and UC-10; reconciliation not defined in MVP. |
| MDA-06 | How is the `role` field synchronized with BetterAuth user creation (webhook vs manual)? | Affects postconditions of UC-01 and UC-03. |
| MDA-07 | Refund execution mechanism for the 48-hour refund promise. | Affects UC-10 exception handling; automatic refund is future work, not in MVP. |

---

## 8. Traceability to Approved Requirements

| Use Case | Related Requirements |
|----------|---------------------|
| UC-01 Register User | AUTH-01, AUTH-06, NF-09 |
| UC-02 Sign In | AUTH-02, AUTH-05, NF-09 |
| UC-03 Sign In with Google | AUTH-03, NF-09 |
| UC-04 Sign Out | AUTH-04, AUTH-05 |
| UC-05 List Stations | SRCH-02 |
| UC-06 Search Trains | SRCH-01, US-01 |
| UC-07 View Seat Map | SEAT-01, US-02 |
| UC-08 Create Booking | BK-01, BK-02, BK-04, SEAT-02, BR-03, US-03, PERM-03 |
| UC-09 Initiate Payment | PAY-01, PAY-02, PAY-07, US-04 |
| UC-10 Receive IPN | PAY-03, PAY-04, PAY-05, PAY-06, PAY-07, PAY-08, BK-03, BR-02, NF-07 |
| UC-11 View Own Bookings | DB-01, PERM-03, US-05 |
| UC-12 View Booking Detail | DB-01, PERM-03 |
| UC-13 View Own Profile | US-06, AUTH-05 |
| UC-14 Create Train | DB-02, US-07, PERM-01 |
| UC-15 Update Train | DB-02, US-07, PERM-01 |
| UC-16 Create Schedule | DB-02, US-08, PERM-01 |
| UC-17 Update Schedule | DB-02, US-08, PERM-01 |
| UC-18 View Operator Bookings | DB-02, PERM-02, US-09 |
| UC-19 List Users | DB-03, US-10, PERM-01 |
| UC-20 Change User Role | DB-03, US-11, PERM-01 |
| UC-21 Create Station | DB-03, US-12 |
| UC-22 Update Station | DB-03, US-12 |
| UC-23 Delete Station | DB-03, US-12 |
| UC-24 View Reports | DB-03, US-13 |
| UC-25 View Admin Dashboard | DB-03, US-13 |

---

**No code written. This use case specification is derived exclusively from approved project documents. Nothing is invented.**
