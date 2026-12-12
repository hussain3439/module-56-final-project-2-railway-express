# Railway Express — Product Backlog

**Source:** `docs/mvp-scope.md`, `docs/user-journey.md`, `docs/use-case-specification.md`, `docs/requirements/srs.md`, `docs/requirements.md`, `docs/architecture.md`, `docs/api-documentation.md`, `docs/acceptance/`, `docs/roadmap.md`, `docs/milestones.md`  
**Status:** Planning only. Zero code written. Zero dependencies installed.  
**Constraint:** Backlog planning only. No application code implementation.  
**MVP Prioritized:** Yes — core booking flow (search → seat → book → pay) delivered before operator/admin dashboards.

---

## 1. Epic Planning

| Epic ID | Title | Goal | Description | Related UC IDs |
|---------|-------|------|-------------|----------------|
| EPIC-01 | Authentication & Access Control | Enable secure user registration, sign-in, and role-based access | Covers email/password + Google auth via BetterAuth, sign-out, session protection, and role enforcement (PERM-01). No `passwordHash` stored in app DB. | UC-01, UC-02, UC-03, UC-04, UC-13 |
| EPIC-02 | Train Discovery & Seat Selection | Let users find trains and view seat availability | Covers station list, train search by source/destination/date, and seat map view (available/booked only, no lock). | UC-05, UC-06, UC-07 |
| EPIC-03 | Booking & Payment Flow | Enable passengers to book seats and pay securely | Covers booking creation with atomic seat check, unique PNR, SSLCommerz sandbox initiation, IPN validation, booking confirmation only after IPN, and 48-hour refund message. | UC-08, UC-09, UC-10 |
| EPIC-04 | Passenger Dashboard | Let passengers view their own bookings and profile | Covers own bookings list (filtered by status), booking detail, and profile view (role, email, name). | UC-11, UC-12, UC-13 |
| EPIC-05 | Operator Train & Schedule Management | Let operators manage their trains, schedules, and view own bookings | Covers create/update trains with coach layout, create/update schedules with route/times/fare, and view bookings for own trains only (PERM-02). | UC-14, UC-15, UC-16, UC-17, UC-18 |
| EPIC-06 | Admin Platform Management | Let admins oversee users, roles, stations, and reports | Covers user list, role assignment, station CRUD, booking/payment reports, and dashboard statistics. | UC-19, UC-20, UC-21, UC-22, UC-23, UC-24, UC-25 |
| EPIC-07 | Responsive Web UI Foundation | Deliver mobile-first responsive UI across all 22 pages | Covers responsive layout (mobile ≥320px, desktop ≥1024px), Next.js App Router, Tailwind CSS + shadcn UI, API client integration. | All UCs (UI layer) |

**Total Epics: 7** (No epics for out-of-scope features: seat locking, cancel/refund, mobile apps, Mongoose, CI/CD, production SSLCommerz, email/SMS)

---

## 2. User Story Planning

### EPIC-01 — Authentication & Access Control (Must)

| Story ID | User Story | Priority | Story Points | Estimation Rationale | Req IDs | UC IDs |
|----------|-----------|----------|--------------|---------------------|---------|--------|
| US-01 | As a user, I want to register with email/password via BetterAuth so that I can create an account | Must | 3 | Standard registration with validation; BetterAuth handles most logic | AUTH-01, AUTH-06, NF-09 | UC-01 |
| US-02 | As a user, I want to register with Google via BetterAuth so that I can sign in without a password | Must | 3 | Google OAuth handled by BetterAuth; minimal custom code | AUTH-03, NF-09 | UC-03 |
| US-03 | As a user, I want to sign in with email/password so that I can access the platform | Must | 2 | Simple sign-in; BetterAuth validates credentials | AUTH-02, AUTH-05, NF-09 | UC-02 |
| US-04 | As a user, I want to sign in with Google so that I can authenticate via social login | Must | 2 | Google callback handled by BetterAuth | AUTH-03, NF-09 | UC-03 |
| US-05 | As a user, I want to sign out so that I can end my session securely | Must | 1 | Simple sign-out endpoint; BetterAuth invalidates session | AUTH-04, AUTH-05 | UC-04 |
| US-06 | As a user, I want to access only role-appropriate features so that the system is secure | Must | 5 | Role middleware + permission enforcement across all protected routes; cross-cutting concern | PERM-01, PERM-02, PERM-03, AUTH-05 | UC-01…UC-25 |

**EPIC-01 Subtotal: 16 points**

### EPIC-02 — Train Discovery & Seat Selection (Must)

| Story ID | User Story | Priority | Story Points | Estimation Rationale | Req IDs | UC IDs |
|----------|-----------|----------|--------------|---------------------|---------|--------|
| US-07 | As a user, I want to view all stations so that I can select source and destination | Must | 2 | Simple GET endpoint returning station list | SRCH-02 | UC-05 |
| US-08 | As a user, I want to search trains by source, destination, and date so that I can find travel options | Must | 5 | Multi-parameter search with seat availability computation; joins across schedules/trains/seats | SRCH-01, US-01 | UC-06 |
| US-09 | As a user, I want to view seat availability for a schedule and date so that I can select available seats | Must | 3 | GET seat map; simple query on seats collection | SEAT-01, US-02 | UC-07 |

**EPIC-02 Subtotal: 10 points**

### EPIC-03 — Booking & Payment Flow (Must)

| Story ID | User Story | Priority | Story Points | Estimation Rationale | Req IDs | UC IDs |
|----------|-----------|----------|--------------|---------------------|---------|--------|
| US-10 | As a passenger, I want to book available seats with atomic check so that I can reserve travel | Must | 8 | Most complex story: atomic `findOneAndUpdate` on multiple seats, PNR generation, booking creation, concurrency handling | BK-01, BK-02, BK-04, SEAT-02, BR-03, US-03, PERM-03 | UC-08 |
| US-11 | As a passenger, I want to initiate SSLCommerz payment so that I can pay for my booking | Must | 5 | SSLCommerz sandbox API integration; payment record creation before redirect | PAY-01, PAY-02, PAY-07, US-04 | UC-09 |
| US-12 | As a system, I want to receive and validate IPN so that booking confirms only after payment verification | Must | 8 | Server-to-server webhook; SSLCommerz validation API; state transitions (pending→confirmed/failed); seat status updates | PAY-03, PAY-04, PAY-05, PAY-06, BK-03, BR-02, NF-07 | UC-10 |
| US-13 | As a passenger, I want to see a refund-in-48-hours message if my seat becomes unavailable after payment so that I know my money is safe | Must | 3 | UI message display when seat unavailable post-payment initiation; no automatic refund logic | PAY-09, US-07 | UC-10 |

**EPIC-03 Subtotal: 24 points**

### EPIC-04 — Passenger Dashboard (Must)

| Story ID | User Story | Priority | Story Points | Estimation Rationale | Req IDs | UC IDs |
|----------|-----------|----------|--------------|---------------------|---------|--------|
| US-14 | As a passenger, I want to view my own bookings so that I can track my travel | Must | 3 | List bookings filtered by userId; optional status filter | DB-01, PERM-03, US-05 | UC-11 |
| US-15 | As a passenger, I want to view booking details so that I can see my booking information | Must | 2 | Single booking retrieval with ownership check | DB-01, PERM-03 | UC-12 |
| US-16 | As a user, I want to view my profile so that I can verify my account details | Must | 2 | Profile retrieval from BetterAuth + users collection | US-06, AUTH-05 | UC-13 |

**EPIC-04 Subtotal: 7 points**

### EPIC-05 — Operator Train & Schedule Management (Must)

| Story ID | User Story | Priority | Story Points | Estimation Rationale | Req IDs | UC IDs |
|----------|-----------|----------|--------------|---------------------|---------|--------|
| US-17 | As an operator, I want to create trains with coach layout so that I can manage my inventory | Must | 5 | Train creation with nested coach/seat layout validation; unique trainNumber check | DB-02, US-07, PERM-01 | UC-14 |
| US-18 | As an operator, I want to update my trains so that I can modify train details | Must | 3 | Partial update with ownership verification | DB-02, US-07, PERM-01 | UC-15 |
| US-19 | As an operator, I want to create schedules so that I can define routes and fares | Must | 5 | Schedule creation with source/dest validation, time format, fare >= 0, train ownership check | DB-02, US-08, PERM-01 | UC-16 |
| US-20 | As an operator, I want to update schedules so that I can modify schedule details | Must | 3 | Partial schedule update with ownership verification | DB-02, US-08, PERM-01 | UC-17 |
| US-21 | As an operator, I want to view bookings for my trains so that I can monitor occupancy | Must | 3 | Bookings filtered by trainId.operatorId; optional status/trainId filters | DB-02, PERM-02, US-09 | UC-18 |

**EPIC-05 Subtotal: 19 points**

### EPIC-06 — Admin Platform Management (Must)

| Story ID | User Story | Priority | Story Points | Estimation Rationale | Req IDs | UC IDs |
|----------|-----------|----------|--------------|---------------------|---------|--------|
| US-22 | As an admin, I want to list all users so that I can oversee platform access | Must | 2 | User list with optional role filter | DB-03, US-10, PERM-01 | UC-19 |
| US-23 | As an admin, I want to change user roles so that I can control access | Must | 3 | Role update with validation (passenger/operator/admin) | DB-03, US-11, PERM-01 | UC-20 |
| US-24 | As an admin, I want to create stations so that I can maintain the station catalog | Must | 3 | Station creation with unique code validation | DB-03, US-12 | UC-21 |
| US-25 | As an admin, I want to update stations so that I can modify station details | Must | 2 | Partial station update with duplicate code check | DB-03, US-12 | UC-22 |
| US-26 | As an admin, I want to delete stations so that I can remove obsolete stations | Must | 3 | Station deletion with schedule dependency check | DB-03, US-12 | UC-23 |
| US-27 | As an admin, I want to view reports so that I can monitor platform statistics | Must | 5 | Aggregated booking/payment stats; optional date range filter | DB-03, US-13 | UC-24 |
| US-28 | As an admin, I want to view dashboard stats so that I can see platform overview | Must | 3 | Platform-wide counts from multiple collections | DB-03, US-13 | UC-25 |

**EPIC-06 Subtotal: 21 points**

### EPIC-07 — Responsive Web UI Foundation (Must)

| Story ID | User Story | Priority | Story Points | Estimation Rationale | Req IDs | UC IDs |
|----------|-----------|----------|--------------|---------------------|---------|--------|
| US-29 | As a user, I want the application to be responsive on mobile and desktop so that I can use it on any device | Must | 8 | Cross-cutting UI concern; all 22 pages must render correctly on ≥320px and ≥1024px viewports | DB-04, NF-01, NF-02 | All UCs |

**EPIC-07 Subtotal: 8 points**

---

### Backlog Totals

| Category | Count |
|----------|-------|
| Epics | 7 |
| User Stories | 29 |
| Priority: Must | 29 |
| Priority: Should | 0 |
| Priority: Could | 0 |
| Total Story Points | 95 |

---

## 3. Task and Sub-Task Planning

### EPIC-01 Tasks (Authentication & Access Control)

| Task ID | Description | Work Type | Dependencies | Story IDs |
|---------|-------------|-----------|--------------|-----------|
| T-01 | Set up BetterAuth in `/server` for email/password + Google | Backend | M1-05 | US-01, US-02, US-03, US-04 |
| T-02 | Create Express auth middleware for role-based access (PERM-01) | Backend | T-01 | US-06 |
| T-03 | Implement `users` collection document creation on BetterAuth user sync | Database | M1-06 | US-01, US-02 |
| T-04 | Build `/auth/login` and `/auth/register` pages (Next.js App Router) | Frontend | T-01 | US-01, US-02, US-03, US-04 |
| T-05 | Build `/auth/callback/google` page | Frontend | T-01 | US-02, US-04 |
| T-06 | Implement sign-out flow (UI + `POST /auth/signout`) | Frontend + Backend | T-01 | US-05 |
| T-07 | Apply role-based route protection to all protected API routes | Backend | T-02 | US-06 |

### EPIC-02 Tasks (Train Discovery & Seat Selection)

| Task ID | Description | Work Type | Dependencies | Story IDs |
|---------|-------------|-----------|--------------|-----------|
| T-08 | Implement `GET /api/stations` endpoint | Backend | M1-06 | US-07 |
| T-09 | Implement `GET /api/trains/search` endpoint with seat availability computation | Backend | M1-06, T-08 | US-08 |
| T-10 | Implement `GET /api/trains/:id/seats` endpoint | Backend | M1-06 | US-09 |
| T-11 | Build home/search page (`/`) with station selection and date picker | Frontend | T-08, T-09 | US-07, US-08 |
| T-12 | Build train detail & seat map page (`/trains/[id]`) | Frontend | T-10 | US-09 |

### EPIC-03 Tasks (Booking & Payment Flow)

| Task ID | Description | Work Type | Dependencies | Story IDs |
|---------|-------------|-----------|--------------|-----------|
| T-13 | Implement `POST /api/bookings` with atomic seat check (`findOneAndUpdate`) | Backend | M1-06, T-09, T-10 | US-10 |
| T-14 | Implement `POST /api/payment/initiate` (SSLCommerz sandbox API call + payment record) | Backend + Integration | T-13 | US-11 |
| T-15 | Implement `POST /api/payment/ipn` webhook with SSLCommerz validation | Backend + Integration | T-14 | US-12 |
| T-16 | Implement booking state transitions (pending → confirmed/failed) based on IPN | Backend | T-15 | US-12 |
| T-17 | Implement 48-hour refund message UI when seat unavailable after payment | Frontend | T-14, T-15 | US-13 |
| T-18 | Build booking confirmation page and payment redirect to SSLCommerz | Frontend | T-14 | US-11 |
| T-19 | Build "Payment processing" page while awaiting IPN | Frontend | T-15 | US-12 |

### EPIC-04 Tasks (Passenger Dashboard)

| Task ID | Description | Work Type | Dependencies | Story IDs |
|---------|-------------|-----------|--------------|-----------|
| T-20 | Implement `GET /api/bookings` (own bookings, PERM-03) | Backend | M1-06 | US-14 |
| T-21 | Implement `GET /api/bookings/:id` (booking detail, PERM-03) | Backend | M1-06 | US-15 |
| T-22 | Implement `GET /api/user/profile` | Backend | M1-06 | US-16 |
| T-23 | Build passenger dashboard page (`/dashboard/passenger`) | Frontend | T-20, T-22 | US-14, US-16 |
| T-24 | Build my bookings page (`/dashboard/passenger/bookings`) | Frontend | T-20 | US-14 |
| T-25 | Build booking detail page (`/dashboard/passenger/bookings/[id]`) | Frontend | T-21 | US-15 |
| T-26 | Build profile page (`/dashboard/passenger/profile`) | Frontend | T-22 | US-16 |

### EPIC-05 Tasks (Operator Management)

| Task ID | Description | Work Type | Dependencies | Story IDs |
|---------|-------------|-----------|--------------|-----------|
| T-27 | Implement `POST /api/operator/trains` | Backend | M1-06 | US-17 |
| T-28 | Implement `PUT /api/operator/trains/:id` with ownership check | Backend | T-27 | US-18 |
| T-29 | Implement `POST /api/operator/schedules` | Backend | M1-06, T-27 | US-19 |
| T-30 | Implement `PUT /api/operator/schedules/:id` with ownership check | Backend | T-29 | US-20 |
| T-31 | Implement `GET /api/operator/bookings` (own trains only, PERM-02) | Backend | M1-06 | US-21 |
| T-32 | Build operator dashboard page (`/dashboard/operator`) | Frontend | T-31 | US-21 |
| T-33 | Build train management pages (`/dashboard/operator/trains`, `[id]`) | Frontend | T-27, T-28 | US-17, US-18 |
| T-34 | Build schedule management pages (`/dashboard/operator/schedules`, `[id]`) | Frontend | T-29, T-30 | US-19, US-20 |
| T-35 | Build operator bookings page (`/dashboard/operator/bookings`) | Frontend | T-31 | US-21 |

### EPIC-06 Tasks (Admin Management)

| Task ID | Description | Work Type | Dependencies | Story IDs |
|---------|-------------|-----------|--------------|-----------|
| T-36 | Implement `GET /api/admin/users` | Backend | M1-06 | US-22 |
| T-37 | Implement `PUT /api/admin/users/:id/role` | Backend | T-36 | US-23 |
| T-38 | Implement `POST /api/admin/stations` | Backend | M1-06 | US-24 |
| T-39 | Implement `PUT /api/admin/stations/:id` | Backend | T-38 | US-25 |
| T-40 | Implement `DELETE /api/admin/stations/:id` with schedule dependency check | Backend | T-38 | US-26 |
| T-41 | Implement `GET /api/admin/reports` | Backend | M1-06 | US-27 |
| T-42 | Implement `GET /api/admin/dashboard` | Backend | M1-06 | US-28 |
| T-43 | Build admin dashboard page (`/dashboard/admin`) | Frontend | T-42 | US-28 |
| T-44 | Build user management pages (`/dashboard/admin/users`, `[id]`) | Frontend | T-36, T-37 | US-22, US-23 |
| T-45 | Build station management pages (`/dashboard/admin/stations`, `[id]`) | Frontend | T-38, T-39, T-40 | US-24, US-25, US-26 |
| T-46 | Build reports page (`/dashboard/admin/reports`) | Frontend | T-41 | US-27 |

### EPIC-07 Tasks (Responsive UI Foundation)

| Task ID | Description | Work Type | Dependencies | Story IDs |
|---------|-------------|-----------|--------------|-----------|
| T-47 | Set up Next.js App Router + Tailwind CSS + shadcn UI in `/client` | Frontend | M1-02 | US-29 |
| T-48 | Create responsive layout shell (navbar, sidebar, responsive breakpoints) | Frontend | T-47 | US-29 |
| T-49 | Implement API client with BetterAuth session handling | Frontend | T-01 | US-29 |
| T-50 | Verify responsive rendering on mobile (≥320px) and desktop (≥1024px) across all 22 pages | Testing | T-48 | US-29 |

### Testing Tasks (Cross-Epic)

| Task ID | Description | Work Type | Dependencies | Story IDs |
|---------|-------------|-----------|--------------|-----------|
| T-51 | Unit tests for all 23 API endpoints (validation, errors, role checks) | Testing | T-01…T-42 | All |
| T-52 | Integration tests: search → seat map → booking → payment → IPN full flow | Testing | T-08…T-16 | US-08, US-09, US-10, US-11, US-12 |
| T-53 | Role-based access tests (403 for cross-role, 401 for unauthenticated) | Testing | T-02, T-07 | US-06 |
| T-54 | Concurrency tests: simultaneous seat booking (atomic check) | Testing | T-13 | US-10 |
| T-55 | Payment flow tests: IPN success, fail, cancel in sandbox | Testing | T-15 | US-12 |
| T-56 | Responsive UI tests on all pages | Testing | T-50 | US-29 |
| T-57 | Acceptance criteria validation: map each AC-* to test results | Testing | T-51…T-56 | All |

### Deployment Tasks (Cross-Epic)

| Task ID | Description | Work Type | Dependencies | Story IDs |
|---------|-------------|-----------|--------------|-----------|
| T-58 | Vercel project setup for client + server | Deployment | M7 complete | All |
| T-59 | Configure production `.env` (never committed) | Deployment | T-58 | All |
| T-60 | Deploy server (Express on Vercel) | Deployment | T-58 | All |
| T-61 | Deploy client (Next.js on Vercel) | Deployment | T-58 | All |
| T-62 | Configure CORS for production client URL | Deployment | T-60, T-61 | All |
| T-63 | Production smoke test (search, book, pay sandbox, IPN) | Testing | T-60, T-61 | All |

**Total Tasks: 63** | **Total Sub-Tasks: 0** (tasks are actionable without further breakdown)

---

## 4. Priority and Estimation

### Approved MVP Priorities (from `docs/mvp-scope.md` §3)

All 29 user stories are **Must** priority. No stories are Should or Could. No priority changes are made because all MVP features are classified as Must in the approved scope.

### Story Point Estimation (Fibonacci: 1, 2, 3, 5, 8)

| Points | Count | Stories |
|--------|-------|---------|
| 1 | 1 | US-05 |
| 2 | 7 | US-03, US-04, US-07, US-15, US-16, US-22, US-25 |
| 3 | 11 | US-01, US-02, US-09, US-13, US-14, US-18, US-20, US-23, US-24, US-26, US-28 |
| 5 | 6 | US-08, US-11, US-17, US-19, US-27, US-29 |
| 8 | 3 | US-10, US-12, US-29 |
| **Total** | **29** | **95 points** |

**Provisional estimates:** All story points are provisional because team capacity and velocity are unknown. No precise development hours or completion dates are invented.

---

## 5. Definition of Done (DoD)

A user story is considered complete when:
- [ ] All backend API endpoints are implemented with validation and error handling
- [ ] All frontend pages are implemented and responsive (mobile ≥320px, desktop ≥1024px)
- [ ] Role-based access is enforced (correct HTTP 401/403 responses)
- [ ] Unit tests pass for the story's endpoints/pages
- [ ] Acceptance criteria from `docs/acceptance/` are met
- [ ] No card data is stored or logged (PAY-07, NF-06)
- [ ] Booking confirms only after IPN validation (BK-03, NF-07)
- [ ] Code reviewed and merged to main branch

---

## 6. Unresolved Decisions

| ID | Decision | Impact | Owner Needed |
|----|----------|--------|--------------|
| UD-01 | Express deployment model on Vercel (API functions vs separate Node service) | Affects `/server` structure and Vercel config | Product Owner |
| UD-02 | Train number and station code formats | Affects validation rules in US-17, US-24 | Product Owner |
| UD-03 | Whether operator-created schedules require admin approval before appearing in search | Affects schedule visibility in US-08, US-19 | Product Owner |
| UD-04 | Limit on seats a passenger can book at once | Affects booking validation in US-10 | Product Owner |
| UD-05 | Handling of `pending` bookings if IPN never arrives | Affects reconciliation and admin operations | Product Owner |
| UD-06 | How `role` field syncs with BetterAuth user creation (webhook vs manual) | Affects auth flow in US-01, US-02 | Product Owner |
| UD-07 | Refund execution mechanism for the 48-hour refund promise | Affects future work; no automatic refund in MVP | Product Owner |

---

**No code written. This product backlog is derived exclusively from approved project documents. Nothing is invented.**
