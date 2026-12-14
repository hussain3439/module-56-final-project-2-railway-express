# Railway Express — Database Design

**Source:** `docs/project-brief.md`, `docs/requirements.md`, `docs/mvp-scope.md`, `docs/requirements/srs.md`, `docs/architecture.md`, `PLANNING_AND_ARCHITECTURE.md`, `AGENTS.md`  
**Status:** Planning only. Zero code written. Zero dependencies installed.  
**Constraint:** Database design only. No application code. MongoDB native driver (NO Mongoose).

---

## 1. Collections Overview

| Collection | Purpose |
|------------|---------|
| `users` | Role assignment linked to BetterAuth user id |
| `stations` | Railway station catalog |
| `trains` | Train master data with coach/seat layout |
| `schedules` | Train schedules, routes, running days, fares |
| `seats` | Seat inventory per schedule-run and travel date |
| `bookings` | Passenger bookings with PNR and status |
| `payments` | Payment records linked to bookings |

---

## 2. Collection Schemas (Fields, Data Types, References)

### 2.1 `users`
BetterAuth owns credentials (`email`, `passwordHash`, `googleId`, sessions). This collection stores only the application `role`.

| Field | Type | Required | Reference | Description |
|-------|------|----------|-----------|-------------|
| `_id` | ObjectId | Yes | — | Primary key; references BetterAuth user id |
| `role` | String ("passenger" \| "operator" \| "admin") | Yes | — | User role for authorization |
| `createdAt` | Date | Yes | — | Record creation timestamp |
| `updatedAt` | Date | Yes | — | Last update timestamp |

**Validation:** `role` must be one of: `passenger`, `operator`, `admin`.

**Rule:** No `email`, `name`, or `passwordHash` stored here. BetterAuth owns those.

---

### 2.2 `stations`

| Field | Type | Required | Reference | Description |
|-------|------|----------|-----------|-------------|
| `_id` | ObjectId | Yes | — | Primary key |
| `code` | String (unique) | Yes | — | Station code, e.g. "DHAKA" |
| `name` | String | Yes | — | Station full name |
| `city` | String | Yes | — | City where station is located |
| `createdAt` | Date | Yes | — | Record creation timestamp |

**Validation:** `code` must be unique.

---

### 2.3 `trains`

| Field | Type | Required | Reference | Description |
|-------|------|----------|-----------|-------------|
| `_id` | ObjectId | Yes | — | Primary key |
| `trainNumber` | String (unique) | Yes | — | Train identifier |
| `name` | String | Yes | — | Train name |
| `operatorId` | ObjectId | Yes | `users._id` | Operator who owns this train |
| `coachLayout` | Array | Yes | — | Array of coach objects |
| `coachLayout[].coachId` | String | Yes | — | Coach identifier within train |
| `coachLayout[].type` | String ("AC" \| "Non-AC" \| "Shovon") | Yes | — | Coach class type |
| `coachLayout[].seats` | Array | Yes | — | Array of seat objects |
| `coachLayout[].seats[].seatNo` | String | Yes | — | Seat number within coach |
| `coachLayout[].seats[].type` | String ("window" \| "aisle" \| "middle") | Yes | — | Seat position type |
| `createdAt` | Date | Yes | — | Record creation timestamp |

**Validation:** `trainNumber` must be unique. `operatorId` must reference an existing `users` document with `role = "operator"`.

---

### 2.4 `schedules`

| Field | Type | Required | Reference | Description |
|-------|------|----------|-----------|-------------|
| `_id` | ObjectId | Yes | — | Primary key |
| `trainId` | ObjectId | Yes | `trains._id` | Train this schedule runs on |
| `sourceStationId` | ObjectId | Yes | `stations._id` | Origin station |
| `destStationId` | ObjectId | Yes | `stations._id` | Destination station |
| `departureTime` | String (HH:mm) | Yes | — | Departure time |
| `arrivalTime` | String (HH:mm) | Yes | — | Arrival time |
| `runningDays` | Array of String | Yes | — | Days of week, e.g. ["Mon","Wed","Fri"] |
| `fare` | Number (BDT) | Yes | — | Ticket fare in BDT |
| `isActive` | Boolean | Yes | — | Whether schedule is active for search |
| `createdAt` | Date | Yes | — | Record creation timestamp |

**Validation:** `trainId`, `sourceStationId`, `destStationId` must reference existing documents. `sourceStationId` != `destStationId`. `fare` must be >= 0.

---

### 2.5 `seats`

One document per seat per schedule-run per travel date. No `locked` status in MVP (postponed per D-04).

| Field | Type | Required | Reference | Description |
|-------|------|----------|-----------|-------------|
| `_id` | ObjectId | Yes | — | Primary key |
| `scheduleId` | ObjectId | Yes | `schedules._id` | Schedule this seat belongs to |
| `travelDate` | Date (YYYY-MM-DD) | Yes | — | Travel date |
| `coachId` | String | Yes | — | Coach identifier (from train coachLayout) |
| `seatNo` | String | Yes | — | Seat number within coach |
| `status` | String ("available" \| "booked") | Yes | — | Seat availability status |
| `bookedBy` | ObjectId | No | `users._id` | User who booked the seat (null if available) |
| `createdAt` | Date | Yes | — | Record creation timestamp |

**Validation:** `status` must be `available` or `booked`. If `status = "booked"`, `bookedBy` must be set. If `status = "available"`, `bookedBy` must be null.

**Concurrency rule:** Seat booking uses atomic `findOneAndUpdate` with condition `status = "available"` to prevent double-booking.

---

### 2.6 `bookings`

| Field | Type | Required | Reference | Description |
|-------|------|----------|-----------|-------------|
| `_id` | ObjectId | Yes | — | Primary key |
| `pnr` | String (unique) | Yes | — | Passenger Name Record, unique booking reference |
| `userId` | ObjectId | Yes | `users._id` | Passenger who made the booking |
| `scheduleId` | ObjectId | Yes | `schedules._id` | Schedule being booked |
| `travelDate` | Date (YYYY-MM-DD) | Yes | — | Travel date |
| `passengerName` | String | Yes | — | Passenger full name |
| `passengerPhone` | String | Yes | — | Passenger phone number |
| `seats` | Array | Yes | — | Array of booked seat objects |
| `seats[].coachId` | String | Yes | — | Coach identifier |
| `seats[].seatNo` | String | Yes | — | Seat number |
| `fare` | Number (BDT) | Yes | — | Total fare paid |
| `status` | String ("pending" \| "confirmed" \| "failed") | Yes | — | Booking lifecycle status |
| `paymentId` | String | No | `payments._id` | Linked payment record |
| `paidAt` | Date | No | — | Timestamp when payment confirmed |
| `createdAt` | Date | Yes | — | Record creation timestamp |
| `updatedAt` | Date | Yes | — | Last update timestamp |

**Validation:** `status` must be `pending`, `confirmed`, or `failed`. `pnr` must be unique. `userId` must reference a `users` document with `role = "passenger"`.

**Rule:** `cancelled` status is not used in MVP (postponed per D-02).

---

### 2.7 `payments`

| Field | Type | Required | Reference | Description |
|-------|------|----------|-----------|-------------|
| `_id` | ObjectId | Yes | — | Primary key |
| `bookingId` | ObjectId | Yes | `bookings._id` | Linked booking |
| `sslcommerzTransactionId` | String | Yes | — | SSLCommerz transaction ID |
| `amount` | Number (BDT) | Yes | — | Payment amount in BDT |
| `currency` | String ("BDT") | Yes | — | Currency code |
| `status` | String ("initiated" \| "success" \| "failed" \| "cancelled") | Yes | — | Payment status |
| `ipnReceived` | Boolean | Yes | — | Whether IPN webhook was received |
| `ipnPayload` | Object | No | — | Raw SSLCommerz IPN payload |
| `createdAt` | Date | Yes | — | Record creation timestamp |
| `updatedAt` | Date | Yes | — | Last update timestamp |

**Validation:** `currency` must be `BDT`. `bookingId` must reference an existing `bookings` document.

**Rule:** No card number, CVV, or expiry stored anywhere (PAY-07, NF-06).

---

## 3. Relationships

```mermaid
erDiagram
    users ||--o{ trains : owns
    users ||--o{ bookings : makes
    stations ||--o{ schedules : source
    stations ||--o{ schedules : destination
    trains ||--o{ schedules : runs_on
    schedules ||--o{ seats : has_inventory
    schedules ||--o{ bookings : generates
    bookings ||--|| payments : paid_by
    users }o--|| payments : initiates (via booking)
```

### Relationship Summary

| Relationship | Cardinality | Description |
|--------------|-------------|-------------|
| users → trains | 1:N | An operator creates many trains |
| users → bookings | 1:N | A passenger makes many bookings |
| stations → schedules | 1:N (source) | A station is source for many schedules |
| stations → schedules | 1:N (dest) | A station is destination for many schedules |
| trains → schedules | 1:N | A train runs many schedules |
| schedules → seats | 1:N | A schedule-run has many seat documents |
| schedules → bookings | 1:N | A schedule generates many bookings |
| bookings → payments | 1:1 | A booking has one payment record |

---

## 4. Seat Availability and Concurrent Booking Safety

### 4.1 Seat Status Model (MVP)

| Status | Meaning | bookedBy |
|--------|---------|----------|
| `available` | Seat can be booked | null |
| `booked` | Seat is confirmed booked | Set to userId |

**No `locked` status** in MVP (seat locking postponed per D-04).

### 4.2 Concurrency Safety

To prevent double-booking when two passengers select the same seat simultaneously:

**Atomic operation:** `findOneAndUpdate` on `seats` collection:
- Filter: `{ _id: seatId, status: "available" }`
- Update: `{ $set: { status: "booked", bookedBy: userId } }`
- Option: `returnDocument: "after"`

If the document is not found (because another request already set `status = "booked"`), the booking request is rejected with "seat no longer available".

### 4.3 Booking Validation at Creation Time

Before creating a `bookings` document:
1. Verify all selected seats have `status = "available"` for the given `scheduleId` + `travelDate` + `coachId` + `seatNo`.
2. Atomically mark each selected seat as `booked`.
3. If any seat is already `booked`, abort the entire booking (no partial booking).

---

## 5. Important Design Decisions

| Decision | Detail | Reason |
|----------|--------|--------|
| No Mongoose | Native MongoDB driver only | Approved D-06 / NF-04; avoids ODM overhead; direct collection control |
| `users` stores only `role` | BetterAuth owns credentials | Approved D-08 / AUTH-06; security: no passwordHash in app DB |
| No `locked` seat status | Status is `available` or `booked` only | Seat locking postponed per D-04; atomic check at booking time suffices for MVP |
| No `cancelled` booking status | Status is `pending` / `confirmed` / `failed` | Cancel & refund postponed per D-02 |
| Currency: BDT | All monetary values in BDT | Approved assumption; NF-12 |
| One seat document per schedule-run per date | Pre-populated inventory | Enables atomic seat-level concurrency control |
| `pnr` unique constraint | Prevents duplicate booking references | Ensures each booking has a unique identifier |
| No card data fields | SSLCommerz handles payment details | Approved PAY-07 / NF-06; PCI-DSS scope offloaded |

---

## 6. Ambiguities (Flagged, Not Assumed)

| ID | Ambiguity | Impact on Design |
|----|-----------|------------------|
| AMB-DB-01 | Specific train number format (e.g., length, pattern) | Affects `trains.trainNumber` validation |
| AMB-DB-02 | Station code format (e.g., 3-letter code) | Affects `stations.code` validation |
| AMB-DB-03 | Max seats per booking | Affects `bookings.seats` array size validation |
| AMB-DB-04 | Whether `coachLayout` seats are pre-populated or generated dynamically | Affects `seats` collection population strategy |
| AMB-DB-05 | Retention policy for `failed` bookings and `payments` | Affects data lifecycle and cleanup |

---

**No application code written. This design is derived exclusively from approved project documents. Nothing is invented.**
