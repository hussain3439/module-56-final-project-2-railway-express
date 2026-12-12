# Railway Express — REST API Documentation

**Source:** `docs/project-brief.md`, `docs/requirements.md`, `docs/mvp-scope.md`, `docs/requirements/srs.md`, `docs/database-design.md`, `docs/database-indexes.md`, `docs/architecture.md`, `PLANNING_AND_ARCHITECTURE.md`, `AGENTS.md`  
**Status:** Planning only. Zero code written. Zero dependencies installed.  
**Constraint:** API design only. No application code implementation.  
**Backend:** Node.js + Express on Vercel. Language: JavaScript. Database: MongoDB Atlas (native MongoDB driver — NO Mongoose).  
**Auth:** BetterAuth (email/password + Google). Session cookie / JWT in `Authorization: Bearer <token>` header.

---

## 1. Conventions

| Item | Convention |
|------|------------|
| Base URL | `https://api.railwayexpress.example.com` (Vercel) |
| Data format | JSON |
| Date format | ISO 8601 (`YYYY-MM-DD` for travelDate, `HH:mm` for times) |
| Currency | BDT (all monetary values) |
| Authentication | BetterAuth session cookie / JWT in `Authorization: Bearer <token>` header |
| Role enforcement | Express middleware checks `user.role` on protected routes |
| Error responses | `400` validation, `401` unauthenticated, `403` forbidden, `404` not found, `409` conflict, `500` server error |
| ID format | MongoDB `ObjectId` (hex string) |

### Standard Error Response Shape

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Human readable error message",
    "details": [ { "field": "seatNo", "message": "Seat already booked" } ]
  }
}
```

---

## 2. Authentication Module (BetterAuth)

BetterAuth handles user registration, login, Google OAuth, and session management internally. The application stores only the `role` field linked to the BetterAuth user id.

### 2.1 POST /auth/signup

**Purpose:** Register a new passenger user with email and password via BetterAuth.

**Request Body:**
```json
{
  "email": "string (required, email format)",
  "password": "string (required, min 6 chars)",
  "name": "string (optional)"
}
```

**Response (201):**
```json
{
  "success": true,
  "user": { "id": "ObjectId", "email": "string" }
}
```

**Validation & Errors:**
- `400` — Email already exists, invalid email format, weak password
- `500` — BetterAuth server error

**Authentication:** None (public)

---

### 2.2 POST /auth/signin

**Purpose:** Authenticate user with email and password via BetterAuth.

**Request Body:**
```json
{
  "email": "string (required)",
  "password": "string (required)"
}
```

**Response (200):**
```json
{
  "success": true,
  "session": { "token": "string", "expiresAt": "ISO date" },
  "user": { "id": "ObjectId", "role": "passenger\|operator\|admin" }
}
```

**Validation & Errors:**
- `401` — Invalid email or password
- `400` — Missing fields

**Authentication:** None (public)

---

### 2.3 GET /auth/callback/google

**Purpose:** Google OAuth callback handled by BetterAuth.

**Query Parameters:**
| Param | Type | Required | Description |
|-------|------|----------|-------------|
| `code` | string | Yes | OAuth authorization code from Google |

**Response (302):** Redirect to dashboard based on user role, or `/auth/login?error=oauth_failed`

**Authentication:** None (public)

---

### 2.4 POST /auth/signout

**Purpose:** Invalidate user session.

**Request Body:** None

**Response (200):**
```json
{ "success": true, "message": "Signed out successfully" }
```

**Validation & Errors:**
- `401` — Invalid or missing session

**Authentication:** Required (any authenticated role)

---

## 3. Public Module

No authentication required. Read-only access to reference data and search.

### 3.1 GET /api/stations

**Purpose:** List all railway stations.

**Query Parameters:** None

**Response (200):**
```json
{
  "success": true,
  "data": [
    { "_id": "ObjectId", "code": "DHAKA", "name": "Dhaka Railway Station", "city": "Dhaka" }
  ]
}
```

**Validation & Errors:** `500` — Database error

**Authentication:** None (public)

---

### 3.2 GET /api/trains/search

**Purpose:** Search trains by source station, destination station, and travel date.

**Query Parameters:**
| Param | Type | Required | Description |
|-------|------|----------|-------------|
| `source` | ObjectId | Yes | Source station id |
| `dest` | ObjectId | Yes | Destination station id |
| `date` | Date (YYYY-MM-DD) | Yes | Travel date |

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "_id": "ObjectId",
      "trainNumber": "string",
      "trainName": "string",
      "departureTime": "HH:mm",
      "arrivalTime": "HH:mm",
      "fare": 1200,
      "runningDays": ["Mon", "Wed", "Fri"],
      "seatAvailability": { "total": 100, "available": 45, "booked": 55 }
    }
  ]
}
```

**Validation & Errors:**
- `400` — Missing or invalid `source`, `dest`, or `date`; `source` == `dest`
- `200` — No trains found (returns empty array `[]`)
- `500` — Database error

**Authentication:** None (public)

---

### 3.3 GET /api/trains/:id/seats

**Purpose:** Get seat map for a specific train schedule on a travel date.

**Path Parameters:**
| Param | Type | Required | Description |
|-------|------|----------|-------------|
| `id` | ObjectId | Yes | Schedule id |

**Query Parameters:**
| Param | Type | Required | Description |
|-------|------|----------|-------------|
| `date` | Date (YYYY-MM-DD) | Yes | Travel date |

**Response (200):**
```json
{
  "success": true,
  "data": {
    "scheduleId": "ObjectId",
    "travelDate": "YYYY-MM-DD",
    "seats": [
      { "_id": "ObjectId", "coachId": "C1", "seatNo": "1A", "status": "available\|booked", "bookedBy": null\|"ObjectId" }
    ]
  }
}
```

**Validation & Errors:**
- `400` — Missing `date` query parameter
- `404` — Schedule not found or no seats for that date
- `500` — Database error

**Authentication:** None (public)

---

## 4. Passenger Module

Authentication required. Role: `passenger`.

### 4.1 POST /api/bookings

**Purpose:** Create a new booking with atomic seat availability check.

**Request Body:**
```json
{
  "scheduleId": "ObjectId (required)",
  "travelDate": "YYYY-MM-DD (required)",
  "passengerName": "string (required)",
  "passengerPhone": "string (required)",
  "seats": [
    { "coachId": "string (required)", "seatNo": "string (required)" }
  ]
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "_id": "ObjectId",
    "pnr": "string (unique)",
    "scheduleId": "ObjectId",
    "travelDate": "YYYY-MM-DD",
    "status": "pending",
    "fare": 1200,
    "seats": [ { "coachId": "C1", "seatNo": "1A" } ],
    "paymentRequired": true
  }
}
```

**Validation & Errors:**
- `400` — Missing fields, invalid seat selection, no seats provided
- `409` — One or more seats already booked (atomic check failed)
- `404` — Schedule not found
- `401` — Unauthenticated
- `500` — Database error

**Authentication:** Required (`role: passenger`)

**Business Rule:** Atomic `findOneAndUpdate` on `seats` with `status = "available"`. If any seat is already `booked`, entire booking is aborted.

---

### 4.2 GET /api/bookings

**Purpose:** List all bookings for the authenticated passenger.

**Query Parameters:**
| Param | Type | Required | Description |
|-------|------|----------|-------------|
| `status` | String | No | Filter by `pending`, `confirmed`, or `failed` |

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "_id": "ObjectId",
      "pnr": "string",
      "scheduleId": "ObjectId",
      "travelDate": "YYYY-MM-DD",
      "passengerName": "string",
      "seats": [ { "coachId": "C1", "seatNo": "1A" } ],
      "fare": 1200,
      "status": "pending\|confirmed\|failed",
      "createdAt": "ISO date"
    }
  ]
}
```

**Validation & Errors:**
- `401` — Unauthenticated
- `500` — Database error

**Authentication:** Required (`role: passenger`)

**Scope:** Only bookings where `userId` matches the authenticated user (PERM-03).

---

### 4.3 GET /api/bookings/:id

**Purpose:** Get details of a specific booking.

**Path Parameters:**
| Param | Type | Required | Description |
|-------|------|----------|-------------|
| `id` | ObjectId | Yes | Booking id |

**Response (200):**
```json
{
  "success": true,
  "data": {
    "_id": "ObjectId",
    "pnr": "string",
    "userId": "ObjectId",
    "scheduleId": "ObjectId",
    "travelDate": "YYYY-MM-DD",
    "passengerName": "string",
    "passengerPhone": "string",
    "seats": [ { "coachId": "C1", "seatNo": "1A" } ],
    "fare": 1200,
    "status": "pending\|confirmed\|failed",
    "paymentId": "String\|null",
    "paidAt": "ISO date\|null",
    "createdAt": "ISO date",
    "updatedAt": "ISO date"
  }
}
```

**Validation & Errors:**
- `401` — Unauthenticated
- `403` — Forbidden (booking does not belong to this passenger)
- `404` — Booking not found
- `500` — Database error

**Authentication:** Required (`role: passenger`)

**Scope:** Passenger can only access their own bookings (PERM-03).

---

### 4.4 POST /api/payment/initiate

**Purpose:** Initiate SSLCommerz payment session for a pending booking.

**Request Body:**
```json
{
  "bookingId": "ObjectId (required)"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "bookingId": "ObjectId",
    "sessionUrl": "https://sandbox.sslcommerz.com/gwprocess/...",
    "tranId": "string",
    "amount": 1200,
    "currency": "BDT"
  }
}
```

**Validation & Errors:**
- `400` — Missing `bookingId`, booking not in `pending` status
- `401` — Unauthenticated
- `403` — Forbidden (booking does not belong to this passenger)
- `404` — Booking not found
- `500` — SSLCommerz API error or database error

**Authentication:** Required (`role: passenger`)

**Business Rule:** Creates `payments` record with `status = "initiated"`. Booking must be `pending` and owned by the authenticated passenger.

---

### 4.5 GET /api/user/profile

**Purpose:** Get authenticated user's profile information.

**Request Body:** None

**Response (200):**
```json
{
  "success": true,
  "data": {
    "_id": "ObjectId",
    "role": "passenger\|operator\|admin",
    "email": "string (from BetterAuth)",
    "name": "string (from BetterAuth)",
    "createdAt": "ISO date"
  }
}
```

**Validation & Errors:**
- `401` — Unauthenticated
- `500` — Database error

**Authentication:** Required (any authenticated role)

---

## 5. Operator Module

Authentication required. Role: `operator`.

### 5.1 POST /api/operator/trains

**Purpose:** Create a new train with coach/seat layout.

**Request Body:**
```json
{
  "trainNumber": "string (required, unique)",
  "name": "string (required)",
  "coachLayout": [
    {
      "coachId": "string (required)",
      "type": "AC\|Non-AC\|Shovon (required)",
      "seats": [
        { "seatNo": "string (required)", "type": "window\|aisle\|middle (required)" }
      ]
    }
  ]
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "_id": "ObjectId",
    "trainNumber": "string",
    "name": "string",
    "operatorId": "ObjectId",
    "coachLayout": [ ... ],
    "createdAt": "ISO date"
  }
}
```

**Validation & Errors:**
- `400` — Missing fields, invalid coach layout, duplicate `trainNumber`
- `401` — Unauthenticated
- `403` — Forbidden (user is not an operator)
- `500` — Database error

**Authentication:** Required (`role: operator`)

**Scope:** `operatorId` is set to the authenticated user's id.

---

### 5.2 PUT /api/operator/trains/:id

**Purpose:** Update an existing train owned by the operator.

**Path Parameters:**
| Param | Type | Required | Description |
|-------|------|----------|-------------|
| `id` | ObjectId | Yes | Train id |

**Request Body:** Same fields as create (partial update allowed).

**Response (200):**
```json
{
  "success": true,
  "data": {
    "_id": "ObjectId",
    "trainNumber": "string",
    "name": "string",
    "coachLayout": [ ... ],
    "updatedAt": "ISO date"
  }
}
```

**Validation & Errors:**
- `400` — Invalid fields
- `401` — Unauthenticated
- `403` — Forbidden (train does not belong to this operator)
- `404` — Train not found
- `500` — Database error

**Authentication:** Required (`role: operator`)

**Scope:** Operator can only update trains where `operatorId` matches their id.

---

### 5.3 POST /api/operator/schedules

**Purpose:** Create a new train schedule with route, times, running days, and fare.

**Request Body:**
```json
{
  "trainId": "ObjectId (required)",
  "sourceStationId": "ObjectId (required)",
  "destStationId": "ObjectId (required)",
  "departureTime": "HH:mm (required)",
  "arrivalTime": "HH:mm (required)",
  "runningDays": ["Mon", "Wed", "Fri"] (required),
  "fare": 1200 (required, number >= 0)
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "_id": "ObjectId",
    "trainId": "ObjectId",
    "sourceStationId": "ObjectId",
    "destStationId": "ObjectId",
    "departureTime": "HH:mm",
    "arrivalTime": "HH:mm",
    "runningDays": ["Mon", "Wed", "Fri"],
    "fare": 1200,
    "isActive": true,
    "createdAt": "ISO date"
  }
}
```

**Validation & Errors:**
- `400` — Missing fields, `sourceStationId` == `destStationId`, invalid time format, negative fare
- `401` — Unauthenticated
- `403` — Forbidden (train does not belong to this operator)
- `404` — Train or station not found
- `500` — Database error

**Authentication:** Required (`role: operator`)

---

### 5.4 PUT /api/operator/schedules/:id

**Purpose:** Update an existing schedule (fares, times, active status).

**Path Parameters:**
| Param | Type | Required | Description |
|-------|------|----------|-------------|
| `id` | ObjectId | Yes | Schedule id |

**Request Body:** Partial update of schedule fields.

**Response (200):**
```json
{
  "success": true,
  "data": {
    "_id": "ObjectId",
    "fare": 1200,
    "isActive": true,
    "updatedAt": "ISO date"
  }
}
```

**Validation & Errors:**
- `400` — Invalid fields
- `401` — Unauthenticated
- `403` — Forbidden (schedule's train does not belong to this operator)
- `404` — Schedule not found
- `500` — Database error

**Authentication:** Required (`role: operator`)

**Scope:** Operator can only update schedules for trains they own.

---

### 5.5 GET /api/operator/bookings

**Purpose:** List all bookings for trains operated by the authenticated operator.

**Query Parameters:**
| Param | Type | Required | Description |
|-------|------|----------|-------------|
| `status` | String | No | Filter by `pending`, `confirmed`, or `failed` |
| `trainId` | ObjectId | No | Filter by specific train |

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "_id": "ObjectId",
      "pnr": "string",
      "passengerName": "string",
      "travelDate": "YYYY-MM-DD",
      "seats": [ { "coachId": "C1", "seatNo": "1A" } ],
      "fare": 1200,
      "status": "pending\|confirmed\|failed",
      "trainId": "ObjectId",
      "createdAt": "ISO date"
    }
  ]
}
```

**Validation & Errors:**
- `401` — Unauthenticated
- `403` — Forbidden (user is not an operator)
- `500` — Database error

**Authentication:** Required (`role: operator`)

**Scope:** Only bookings linked to schedules where `trainId.operatorId` matches the authenticated operator (PERM-02).

---

## 6. Admin Module

Authentication required. Role: `admin`.

### 6.1 GET /api/admin/users

**Purpose:** List all users with their roles.

**Query Parameters:**
| Param | Type | Required | Description |
|-------|------|----------|-------------|
| `role` | String | No | Filter by `passenger`, `operator`, or `admin` |

**Response (200):**
```json
{
  "success": true,
  "data": [
    { "_id": "ObjectId", "role": "passenger\|operator\|admin", "createdAt": "ISO date" }
  ]
}
```

**Validation & Errors:**
- `401` — Unauthenticated
- `403` — Forbidden (user is not an admin)
- `500` — Database error

**Authentication:** Required (`role: admin`)

---

### 6.2 PUT /api/admin/users/:id/role

**Purpose:** Assign or change a user's role.

**Path Parameters:**
| Param | Type | Required | Description |
|-------|------|----------|-------------|
| `id` | ObjectId | Yes | User id |

**Request Body:**
```json
{
  "role": "passenger\|operator\|admin (required)"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "_id": "ObjectId",
    "role": "passenger\|operator\|admin",
    "updatedAt": "ISO date"
  }
}
```

**Validation & Errors:**
- `400` — Invalid role value
- `401` — Unauthenticated
- `403` — Forbidden (user is not an admin)
- `404` — User not found
- `500` — Database error

**Authentication:** Required (`role: admin`)

---

### 6.3 POST /api/admin/stations

**Purpose:** Create a new railway station.

**Request Body:**
```json
{
  "code": "string (required, unique, e.g. 'DHAKA')",
  "name": "string (required)",
  "city": "string (required)"
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "_id": "ObjectId",
    "code": "DHAKA",
    "name": "Dhaka Railway Station",
    "city": "Dhaka",
    "createdAt": "ISO date"
  }
}
```

**Validation & Errors:**
- `400` — Missing fields, duplicate `code`
- `401` — Unauthenticated
- `403` — Forbidden (user is not an admin)
- `500` — Database error

**Authentication:** Required (`role: admin`)

---

### 6.4 PUT /api/admin/stations/:id

**Purpose:** Update an existing station.

**Path Parameters:**
| Param | Type | Required | Description |
|-------|------|----------|-------------|
| `id` | ObjectId | Yes | Station id |

**Request Body:** Partial update of station fields.

**Response (200):**
```json
{
  "success": true,
  "data": {
    "_id": "ObjectId",
    "code": "string",
    "name": "string",
    "city": "string",
    "updatedAt": "ISO date"
  }
}
```

**Validation & Errors:**
- `400` — Invalid fields, duplicate `code`
- `401` — Unauthenticated
- `403` — Forbidden (user is not an admin)
- `404` — Station not found
- `500` — Database error

**Authentication:** Required (`role: admin`)

---

### 6.5 DELETE /api/admin/stations/:id

**Purpose:** Delete a station.

**Path Parameters:**
| Param | Type | Required | Description |
|-------|------|----------|-------------|
| `id` | ObjectId | Yes | Station id |

**Response (200):**
```json
{ "success": true, "message": "Station deleted successfully" }
```

**Validation & Errors:**
- `400` — Station has associated schedules (cannot delete)
- `401` — Unauthenticated
- `403` — Forbidden (user is not an admin)
- `404` — Station not found
- `500` — Database error

**Authentication:** Required (`role: admin`)

---

### 6.6 GET /api/admin/reports

**Purpose:** Get booking and payment reports for admin oversight.

**Query Parameters:**
| Param | Type | Required | Description |
|-------|------|----------|-------------|
| `startDate` | Date | No | Report start date |
| `endDate` | Date | No | Report end date |

**Response (200):**
```json
{
  "success": true,
  "data": {
    "totalBookings": 150,
    "confirmedBookings": 120,
    "pendingBookings": 20,
    "failedBookings": 10,
    "totalRevenue": 144000,
    "currency": "BDT"
  }
}
```

**Validation & Errors:**
- `400` — Invalid date range
- `401` — Unauthenticated
- `403` — Forbidden (user is not an admin)
- `500` — Database error

**Authentication:** Required (`role: admin`)

---

### 6.7 GET /api/admin/dashboard

**Purpose:** Get admin dashboard statistics.

**Response (200):**
```json
{
  "success": true,
  "data": {
    "totalUsers": 500,
    "totalOperators": 25,
    "totalPassengers": 474,
    "totalAdmins": 1,
    "totalTrains": 15,
    "totalSchedules": 60,
    "totalStations": 20
  }
}
```

**Validation & Errors:**
- `401` — Unauthenticated
- `403` — Forbidden (user is not an admin)
- `500` — Database error

**Authentication:** Required (`role: admin`)

---

## 7. Payment IPN Module (Server-to-Server)

### 7.1 POST /api/payment/ipn

**Purpose:** Receive and validate SSLCommerz Instant Payment Notification (IPN) webhook.

**Request Body:** SSLCommerz IPN payload (form-encoded or JSON, depends on SSLCommerz sandbox configuration).

**Response (200):**
```json
{ "success": true, "message": "IPN processed successfully" }
```

**Validation & Errors:**
- `400` — Invalid IPN signature or payload (rejected before acknowledgment)
- `400` — Transaction ID or amount mismatch (rejected before acknowledgment)
- `500` — Server error during validation
- `200` — Always return HTTP 200 to SSLCommerz to acknowledge receipt (even on business logic failure); business result is in the response body

**Authentication:** None (public — SSLCommerz server calls this endpoint)

**Business Rules:**
- Validates transaction ID, amount, and status against SSLCommerz validation API
- On valid success: `bookings.status = "confirmed"`, `payments.status = "success"`, `seats.status = "booked"`, `seats.bookedBy = userId`
- On fail/cancel: `bookings.status = "failed"`, seats remain `available`, `payments.status = "failed"\|"cancelled"`
- Booking confirms **only** after IPN validation — client-side return URL is never trusted
- Card data is never stored (PAY-07)

---

## 8. Endpoint Summary by Module

| Module | Endpoint | Method | Auth | Role |
|--------|----------|--------|------|------|
| Auth | `/auth/signup` | POST | No | — |
| Auth | `/auth/signin` | POST | No | — |
| Auth | `/auth/callback/google` | GET | No | — |
| Auth | `/auth/signout` | POST | Yes | Any |
| Public | `/api/stations` | GET | No | — |
| Public | `/api/trains/search` | GET | No | — |
| Public | `/api/trains/:id/seats` | GET | No | — |
| Passenger | `/api/bookings` | POST | Yes | passenger |
| Passenger | `/api/bookings` | GET | Yes | passenger |
| Passenger | `/api/bookings/:id` | GET | Yes | passenger |
| Passenger | `/api/payment/initiate` | POST | Yes | passenger |
| Passenger | `/api/user/profile` | GET | Yes | Any |
| Operator | `/api/operator/trains` | POST | Yes | operator |
| Operator | `/api/operator/trains/:id` | PUT | Yes | operator |
| Operator | `/api/operator/schedules` | POST | Yes | operator |
| Operator | `/api/operator/schedules/:id` | PUT | Yes | operator |
| Operator | `/api/operator/bookings` | GET | Yes | operator |
| Admin | `/api/admin/users` | GET | Yes | admin |
| Admin | `/api/admin/users/:id/role` | PUT | Yes | admin |
| Admin | `/api/admin/stations` | POST | Yes | admin |
| Admin | `/api/admin/stations/:id` | PUT | Yes | admin |
| Admin | `/api/admin/stations/:id` | DELETE | Yes | admin |
| Admin | `/api/admin/reports` | GET | Yes | admin |
| Admin | `/api/admin/dashboard` | GET | Yes | admin |
| Payment | `/api/payment/ipn` | POST | No | — (SSLCommerz server) |

**Total: 23 endpoints** (no duplicates)

---

## 9. Ambiguities (Flagged, Not Assumed)

| ID | Ambiguity | Impact on API |
|----|-----------|---------------|
| AMB-API-01 | Exact SSLCommerz sandbox IPN payload format | Affects `/api/payment/ipn` request body parsing |
| AMB-API-02 | Whether Express runs as Vercel API functions or separate Node service | Affects URL prefix and route registration |
| AMB-API-03 | Train number and station code format validation rules | Affects request validation in train/station endpoints |
| AMB-API-04 | Max seats a passenger can book at once | Affects `/api/bookings` request body validation |
| AMB-API-05 | Refund execution mechanism (manual vs automatic) | No refund endpoint in MVP; future endpoint needed |
| AMB-API-06 | Role sync timing with BetterAuth user creation | Affects when `users` collection `role` is available |

---

**No application code written. This API documentation is derived exclusively from approved project documents. Nothing is invented.**
