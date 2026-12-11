# Railway Express — System Architecture

**Source:** `docs/project-brief.md`, `docs/requirements.md`, `docs/mvp-scope.md`, `docs/requirements/srs.md`, `docs/user-journey.md`, `docs/page-list.md`, `PLANNING_AND_ARCHITECTURE.md`, `AGENTS.md`  
**Status:** Planning only. Zero code written. Zero dependencies installed.  
**Constraint:** Architecture design only. No code implementation.

---

## 1. Architecture Diagram

```mermaid
flowchart TD
    subgraph Client["Client Browser (Next.js /client)"]
        C1[Public Pages: Search, Train Detail, Login, Register]
        C2[Passenger Dashboard]
        C3[Operator Dashboard]
        C4[Admin Dashboard]
        C5[shadcn UI + Tailwind CSS]
    end

    subgraph Server["Backend Server (Express on Vercel /server)"]
        S1[API Routes: Public, Passenger, Operator, Admin]
        S2[Auth Middleware: Role-based access]
        S3[BetterAuth: Email/Password + Google]
        S4[Booking Service: Atomic seat check]
        S5[Payment Service: SSLCommerz initiation + IPN]
        S6[MongoDB Native Driver]
    end

    subgraph Database["MongoDB Atlas"]
        D1[users: _id, role only]
        D2[stations]
        D3[trains]
        D4[schedules]
        D5[seats: available/booked]
        D6[bookings: pending/confirmed/failed]
        D7[payments]
    end

    subgraph External["External Services"]
        E1[SSLCommerz Sandbox]
        E2[Google OAuth]
    end

    C1 -->|HTTPS API calls| S1
    C2 -->|HTTPS API calls| S1
    C3 -->|HTTPS API calls| S1
    C4 -->|HTTPS API calls| S1
    S1 --> S2
    S2 --> S3
    S1 --> S4
    S1 --> S5
    S4 -->|Native driver| D5
    S4 -->|Native driver| D6
    S5 -->|Native driver| D7
    S3 -->|Native driver| D1
    S5 -->|Server-to-server IPN| E1
    S3 -->|OAuth callback| E2
    S1 -->|Read/Write| D2
    S1 -->|Read/Write| D3
    S1 -->|Read/Write| D4
```

---

## 2. Layer Responsibilities

### 2.1 Frontend — `/client` (Next.js, JavaScript, Tailwind CSS, shadcn UI)

**Responsibilities:**
- Render all 22 pages listed in `docs/page-list.md`.
- Manage client-side routing via Next.js App Router.
- Consume Express REST API over HTTPS.
- Handle authentication state (session from BetterAuth).
- Render responsive UI (mobile-first) per NF-02.
- Form input collection and client-side validation.
- Display seat map (available / booked only — no lock state in MVP).
- Redirect user to SSLCommerz checkout URL returned by server.
- Show "Payment processing" page while awaiting IPN.

**Not responsible for:**
- Payment processing or card data handling (offloaded to SSLCommerz).
- Server-side business logic (atomic seat checks, IPN validation).
- Database access (all data access goes through `/server` APIs).

### 2.2 Backend — `/server` (Express, JavaScript, runs on Vercel)

**Responsibilities:**
- Expose REST API routes: public, passenger, operator, admin.
- Enforce role-based access via Express middleware (PERM-01..03).
- Host BetterAuth for email/password and Google authentication.
- Validate booking requests with atomic seat check (SEAT-02).
- Create booking records with status `pending`.
- Initiate SSLCommerz payment sessions (PAY-01).
- Save payment records before redirect (PAY-02).
- Receive and validate SSLCommerz IPN webhooks (PAY-03, PAY-04).
- Transition booking status to `confirmed` only after validated IPN (PAY-05).
- Mark bookings `failed` on invalid/cancelled IPN (PAY-06).
- Connect to MongoDB Atlas via native driver (no Mongoose).
- Never log or store card data (PAY-07, NF-06).

**Not responsible for:**
- Rendering UI (handled by `/client`).
- Processing card details (offloaded to SSLCommerz).
- Seat locking / temporary hold (postponed per D-04).
- Cancel or refund logic (postponed per D-02).

### 2.3 Database — MongoDB Atlas

**Responsibilities:**
- Store application data as documents using the native MongoDB driver.
- Enforce unique indexes: `users._id`, `stations.code`, `trains.trainNumber`, `bookings.pnr`, `seats.scheduleId+travelDate+coachId+seatNo`.
- Support atomic `findOneAndUpdate` operations for seat availability checks.

**Collections and fields (from approved data model):**

| Collection | Fields Stored by Us | Owned By |
|------------|-------------------|----------|
| `users` | `_id`, `role`, `createdAt`, `updatedAt` | BetterAuth owns credentials; we store only `role` |
| `stations` | `_id`, `code`, `name`, `city` | Us |
| `trains` | `_id`, `trainNumber`, `name`, `operatorId`, `coachLayout`, `createdAt` | Us |
| `schedules` | `_id`, `trainId`, `sourceStationId`, `destStationId`, `departureTime`, `arrivalTime`, `runningDays`, `fare`, `isActive`, `createdAt` | Us |
| `seats` | `_id`, `scheduleId`, `travelDate`, `coachId`, `seatNo`, `status` (`available`\|`booked`), `bookedBy`, `createdAt` | Us |
| `bookings` | `_id`, `pnr`, `userId`, `scheduleId`, `travelDate`, `passengerName`, `passengerPhone`, `seats`, `fare`, `status` (`pending`\|`confirmed`\|`failed`), `paymentId`, `paidAt`, `createdAt`, `updatedAt` | Us |
| `payments` | `_id`, `bookingId`, `sslcommerzTransactionId`, `amount`, `currency` (`BDT`), `status`, `ipnReceived`, `ipnPayload`, `createdAt`, `updatedAt` | Us |

**Not stored by us:**
- `passwordHash`, `email`, `name`, Google ID, sessions — owned by BetterAuth.
- Card numbers, CVV, expiry — never stored (PAY-07).

---

## 3. Application Modules and Boundaries

### 3.1 Module Boundaries

```
┌─────────────────────────────────────────────────────────────┐
│                    CLIENT  (/client)                        │
│  • Next.js App Router                                         │
│  • Page components (22 pages)                                 │
│  • API client (fetch to /server)                              │
│  • Auth state (session from BetterAuth)                       │
└─────────────────────────────────────────────────────────────┘
                         HTTPS
┌─────────────────────────────────────────────────────────────┐
│                   SERVER  (/server on Vercel)               │
│  • API Routes layer                                           │
│  • Auth middleware (role-based)                               │
│  • BetterAuth module                                          │
│  • Booking service (atomic seat check)                        │
│  • Payment service (SSLCommerz + IPN)                         │
│  • MongoDB native driver (data access)                        │
└─────────────────────────────────────────────────────────────┘
                         Native Driver
┌─────────────────────────────────────────────────────────────┐
│                 DATABASE  (MongoDB Atlas)                     │
│  • Collections: users, stations, trains, schedules,           │
│    seats, bookings, payments                                  │
└─────────────────────────────────────────────────────────────┘
```

### 3.2 Boundary Rules

| Boundary | Rule |
|----------|------|
| Client ↔ Server | All communication via HTTPS REST API. No direct database access from client. |
| Server ↔ Database | All data access via MongoDB native driver. No Mongoose. |
| Server → SSLCommerz | Server initiates payment and receives IPN webhook. Client never contacts SSLCommerz directly. |
| Server → Google OAuth | BetterAuth handles OAuth callback. Server does not implement custom OAuth logic. |
| Client ↔ SSLCommerz | Client is redirected to SSLCommerz sandbox checkout URL returned by server. |

---

## 4. Authentication and Authorization Flow

### 4.1 Authentication (BetterAuth)

1. User submits email/password or selects Google on `/auth/login` or `/auth/register`.
2. BetterAuth validates credentials or completes Google OAuth callback.
3. BetterAuth creates or links a user record (owns `email`, `passwordHash`, `googleId`, session).
4. Application `users` collection receives a document with `_id` (linked to BetterAuth user) and `role` only.
5. BetterAuth issues a session (JWT or cookie).
6. Client includes session in subsequent API requests.
7. Express auth middleware validates session on protected routes.

### 4.2 Authorization (Role-Based Access)

| Route Pattern | Allowed Roles | Enforcement |
|---------------|---------------|-------------|
| `/api/bookings`, `/api/user/*` | passenger | Middleware checks `user.role === "passenger"` |
| `/api/operator/*` | operator | Middleware checks `user.role === "operator"` |
| `/api/admin/*` | admin | Middleware checks `user.role === "admin"` |
| `/api/stations`, `/api/trains/search`, `/api/trains/:id/seats` | public (read) | No auth required |

- Operator can access only bookings linked to schedules where `trainId.operatorId` matches session user (PERM-02).
- Passenger can access only bookings where `userId` matches session user (PERM-03).
- Unauthenticated or unauthorized access returns 401 or 403.

---

## 5. Booking and Payment Flow

### 5.1 Booking Flow (No Seat Lock in MVP)

1. Passenger selects train + schedule + travel date on `/trains/[id]`.
2. Client calls `GET /api/trains/:id/seats?date=` to load seat map.
3. Passenger selects available seat(s).
4. Client calls `POST /api/bookings` with passenger details and selected seats.
5. Server performs atomic `findOneAndUpdate` on `seats` where `status = "available"`:
   - Success → seat marked `booked`, booking created with status `pending`, unique `pnr` generated.
   - Failure (seat already `booked`) → reject with "seat no longer available".
6. Client calls `POST /api/payment/initiate`.
7. Server calls SSLCommerz initiation API, saves `payments` record (`status="initiated"`), returns session URL.
8. Client redirects passenger to SSLCommerz sandbox checkout.

### 5.2 Payment Flow (SSLCommerz Sandbox with IPN)

1. Passenger completes payment (or cancels) on SSLCommerz sandbox.
2. SSLCommerz redirects passenger to success/fail URL (client-side only — **not trusted**).
3. SSLCommerz sends server-to-server IPN POST to `/api/payment/ipn`.
4. Server validates transaction ID, amount, and status against SSLCommerz validation API.
5. Outcome:
   - Valid success → `bookings.status="confirmed"`, `payments.status="success"`, `seats.status="booked"`, `seats.bookedBy=userId`.
   - Invalid/fail/cancel → `bookings.status="failed"`, seats remain `available`, `payments.status="failed"`\|`"cancelled"`.
6. Booking confirms **only** after IPN validation (BK-03, PAY-05).

---

## 6. Component Communication

| From | To | Protocol | Trigger |
|------|-----|----------|---------|
| Client | Server | HTTPS REST API | User actions (search, book, pay, manage) |
| Server | MongoDB Atlas | Native MongoDB driver | Data read/write |
| Server | SSLCommerz Sandbox | HTTPS API | Payment initiation, IPN validation |
| SSLCommerz | Server | HTTPS webhook (IPN) | Payment result notification |
| Server | Google OAuth | HTTPS (via BetterAuth) | Social login |
| Client | SSLCommerz | HTTPS redirect | Payment checkout (URL from server) |

---

## 7. Architectural Trade-offs

| Decision | Trade-off | Rationale (from approved docs) |
|----------|-----------|-------------------------------|
| Single repo (`/client` + `/server`) | Simpler deployment; coupled release cycle | Solo project, minimal tooling (D-07, NF-05) |
| Express on Vercel | Serverless cold starts; limited long-running processes | Approved deployment target (D-05, NF-13) |
| MongoDB native driver (no Mongoose) | More boilerplate; no built-in schema validation | Approved technical decision (D-06, NF-04) |
| BetterAuth owns credentials; we store only `role` | Split user data across systems; need to sync `role` on user creation | Security: no `passwordHash` in our DB (D-08, AUTH-06) |
| No seat locking (atomic check only) | Race condition window between seat selection and booking creation | Simpler MVP; concurrency handled at booking time (D-04, SEAT-03) |
| SSLCommerz sandbox, IPN-only confirmation | Delayed booking confirmation; pending state possible | Security: never store card data; server-side validation (D-02, PAY-05) |
| No cancel/refund | Passengers cannot undo bookings in MVP | Postponed to Later per scope (D-02) |
| No CI/CD, PR gates, ADR | Manual deployment; less process overhead | Solo personal project, minimal tooling (NF-10) |
| JavaScript (not TypeScript) | No compile-time type checking | Approved language decision (D-01, NF-03) |
| Ticket unavailable after payment | Refund message shown to user; refund execution is future work | Business rule: passenger sees "Your money will be refunded in 48 hours" when seat is taken by another passenger after payment initiation |

---

## 8. Constraints (from approved decisions)

- Web only, responsive (NF-01, NF-02).
- JavaScript implementation (NF-03).
- MongoDB Atlas, native driver only (NF-04).
- Single repository, `/client` + `/server` (NF-05).
- No card data persisted (NF-06).
- Booking confirms only after IPN (NF-07).
- SSLCommerz sandbox (NF-08).
- BetterAuth for auth (NF-09).
- Minimal tooling, no CI/ADR/PR/infra (NF-10).
- `.env` never committed (NF-11).
- Small scale, no compliance rules (NF-12).

---

**No code written. This architecture is derived exclusively from approved project documents. Nothing is invented.**
