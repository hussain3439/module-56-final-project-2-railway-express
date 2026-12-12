# Railway Express — Development Milestones

**Source:** `docs/project-brief.md`, `docs/requirements.md`, `docs/mvp-scope.md`, `docs/requirements/srs.md`, `docs/database-design.md`, `docs/database-indexes.md`, `docs/architecture.md`, `docs/user-journey.md`, `docs/api-documentation.md`, `docs/acceptance/`, `docs/roadmap.md`, `PLANNING_AND_ARCHITECTURE.md`, `AGENTS.md`  
**Status:** Planning only. Zero code written. Zero dependencies installed.  
**Constraint:** Milestone planning only. No application code implementation.  
**MVP Prioritized:** Yes — core booking flow (search → seat → book → pay) delivered before operator/admin dashboards.

---

## Milestone 0 — Planning & Documentation ✅ (Complete)

**Objective:** Finalize all planning artifacts before any code is written.

**Tasks:**
- M0-01: Project brief, requirements, SRS, MVP scope
- M0-02: Database design, indexes, architecture
- M0-03: API documentation (`docs/api-documentation.md`)
- M0-04: Acceptance criteria (`docs/acceptance/`)
- M0-05: User journeys, page list
- M0-06: Development roadmap (`docs/roadmap.md`)

**Dependencies:** None

**Expected Deliverables:** All documents in `docs/` folder completed and approved

**Acceptance Criteria:**
- All planning docs derived exclusively from approved sources
- No application code written

**Completion Checklist:**
- [ ] `docs/api-documentation.md` — 23 endpoints documented
- [ ] `docs/acceptance/` — All AC-* criteria written
- [ ] `docs/roadmap.md` — 6 phases defined
- [ ] Planning reviewed and approved

---

## Milestone 1 — Project Foundation & Infrastructure

**Objective:** Set up the repository skeleton, environment configuration, database connection, and auth foundation without implementing business features.

**Tasks and Subtasks:**

| ID | Task | Subtasks |
|----|------|----------|
| M1-01 | Initialize repository | Create root `package.json`, `.gitignore`, `.env.example`, `README.md` |
| M1-02 | Create folder structure | `/client` (Next.js App Router) + `/server` (Express on Vercel) |
| M1-03 | Configure environment | `.env.example` with placeholder keys for MongoDB Atlas, BetterAuth, SSLCommerz sandbox |
| M1-04 | Set up MongoDB Atlas connection | `/server/src/config/` — native MongoDB driver connection (no Mongoose) |
| M1-05 | Install BetterAuth | Configure BetterAuth in `/server` for email/password + Google |
| M1-06 | Create database collections & indexes | `users`, `stations`, `trains`, `schedules`, `seats`, `bookings`, `payments` + unique/compound indexes per `docs/database-indexes.md` |
| M1-07 | Configure CORS | Allow client origin (`localhost:3000` dev, Vercel production) |

**Dependencies:** M0 (Planning complete)

**Expected Deliverables:**
- Empty repo structure with `/client` and `/server`
- `.env.example` with placeholder keys (`.env` never committed)
- MongoDB Atlas connection via native driver
- BetterAuth installed and configured
- All 7 collections created with indexes

**Acceptance Criteria:**
- `users`, `stations`, `trains`, `schedules`, `seats`, `bookings`, `payments` collections exist
- Unique indexes: `users._id`, `stations.code`, `trains.trainNumber`, `bookings.pnr`, `payments.bookingId`, `payments.sslcommerzTransactionId`, `seats.scheduleId+travelDate+coachId+seatNo`
- BetterAuth handles email/password + Google
- CORS configured for client origin

**Completion Checklist:**
- [ ] Repo initialized with `.gitignore`, `.env.example`, `README.md`
- [ ] `/client` and `/server` folders created
- [ ] `.env.example` has all placeholder keys
- [ ] MongoDB Atlas connection via native driver (no Mongoose)
- [ ] BetterAuth configured for email/password + Google
- [ ] All 7 collections created in MongoDB Atlas
- [ ] All required indexes created via native driver
- [ ] CORS configured

---

## Milestone 2 — Backend APIs: Auth, Public & Passenger Booking

**Objective:** Implement authentication, public search/seat APIs, and passenger booking APIs — the core MVP booking flow backend.

**Tasks and Subtasks:**

| ID | Task | Endpoint | Role |
|----|------|----------|------|
| M2-01 | Register endpoint | `POST /auth/signup` | Public |
| M2-02 | Signin endpoint | `POST /auth/signin` | Public |
| M2-03 | Google callback | `GET /auth/callback/google` | Public |
| M2-04 | Signout endpoint | `POST /auth/signout` | Any authenticated |
| M2-05 | List stations | `GET /api/stations` | Public |
| M2-06 | Search trains | `GET /api/trains/search` | Public |
| M2-07 | Seat map | `GET /api/trains/:id/seats` | Public |
| M2-08 | Create booking | `POST /api/bookings` | passenger |
| M2-09 | List my bookings | `GET /api/bookings` | passenger |
| M2-10 | Booking detail | `GET /api/bookings/:id` | passenger |
| M2-11 | Initiate payment | `POST /api/payment/initiate` | passenger |
| M2-12 | User profile | `GET /api/user/profile` | Any authenticated |

**Dependencies:** M1 (Foundation complete)

**Expected Deliverables:**
- 12 API endpoints implemented
- Role-based access middleware (passenger, operator, admin)
- Standard error response shape
- Atomic seat check (`findOneAndUpdate` where `status="available"`)
- BetterAuth session validation on protected routes

**Acceptance Criteria:**
- AC-AUTH-01 to AC-AUTH-05 (Registration, signin, Google, signout, protected routes)
- AC-SRCH-01 to AC-SRCH-02 (Stations list, train search)
- AC-SEAT-01 (Seat map view)
- AC-BK-01 (Create pending booking with atomic seat check)
- AC-PAY-01 (Initiate SSLCommerz payment)
- AC-DB-PAX-01 to AC-DB-PAX-03 (Own bookings, booking detail, profile)

**Completion Checklist:**
- [ ] `POST /auth/signup` — returns 201, creates BetterAuth user + role record
- [ ] `POST /auth/signin` — returns 200 with session + role
- [ ] `GET /auth/callback/google` — OAuth redirect handled
- [ ] `POST /auth/signout` — invalidates session, returns 200
- [ ] `GET /api/stations` — returns station list, no auth required
- [ ] `GET /api/trains/search` — returns trains with seat availability, validates source/dest/date
- [ ] `GET /api/trains/:id/seats` — returns seat map with available/booked status
- [ ] `POST /api/bookings` — atomic seat check, creates pending booking with unique PNR
- [ ] `GET /api/bookings` — returns only authenticated passenger's bookings (PERM-03)
- [ ] `GET /api/bookings/:id` — returns booking detail, 403 if not owner
- [ ] `POST /api/payment/initiate` — creates payments record, returns session URL
- [ ] `GET /api/user/profile` — returns role, email, name from BetterAuth
- [ ] Role middleware blocks cross-role access (403)
- [ ] Standard error response shape implemented

---

## Milestone 3 — Backend APIs: Operator, Admin & Payment IPN

**Objective:** Implement operator management, admin management, and SSLCommerz IPN webhook APIs.

**Tasks and Subtasks:**

| ID | Task | Endpoint | Role |
|----|------|----------|------|
| M3-01 | Create train | `POST /api/operator/trains` | operator |
| M3-02 | Update train | `PUT /api/operator/trains/:id` | operator |
| M3-03 | Create schedule | `POST /api/operator/schedules` | operator |
| M3-04 | Update schedule | `PUT /api/operator/schedules/:id` | operator |
| M3-05 | Operator bookings | `GET /api/operator/bookings` | operator |
| M3-06 | List users | `GET /api/admin/users` | admin |
| M3-07 | Change user role | `PUT /api/admin/users/:id/role` | admin |
| M3-08 | Create station | `POST /api/admin/stations` | admin |
| M3-09 | Update station | `PUT /api/admin/stations/:id` | admin |
| M3-10 | Delete station | `DELETE /api/admin/stations/:id` | admin |
| M3-11 | Reports | `GET /api/admin/reports` | admin |
| M3-12 | Dashboard stats | `GET /api/admin/dashboard` | admin |
| M3-13 | IPN webhook | `POST /api/payment/ipn` | Public (SSLCommerz server) |

**Dependencies:** M2 (Auth, Public, Passenger Booking complete)

**Expected Deliverables:**
- 13 API endpoints implemented
- Operator scope enforcement (PERM-02: only own trains/bookings)
- Admin scope enforcement (full access to users, stations, reports)
- IPN validation against SSLCommerz validation API
- Booking state transitions: pending → confirmed/failed based on IPN

**Acceptance Criteria:**
- AC-DB-OP-01 to AC-DB-OP-05 (Create/update trains, schedules, view own bookings)
- AC-DB-AD-01 to AC-DB-AD-07 (Users, roles, stations CRUD, reports, dashboard)
- AC-PAY-02 to AC-PAY-05 (IPN success/fail, client URL not trusted, no card data)
- AC-CRIT-02 (Booking confirms only after IPN)
- AC-CRIT-03 (Seat unavailable after payment → failed + 48-hour refund message)
- AC-CRIT-04 (Role-based access enforcement)

**Completion Checklist:**
- [ ] `POST /api/operator/trains` — creates train with operatorId = authenticated user
- [ ] `PUT /api/operator/trains/:id` — updates own train only, 403 otherwise
- [ ] `POST /api/operator/schedules` — creates schedule linked to operator's train
- [ ] `PUT /api/operator/schedules/:id` — updates own schedule only
- [ ] `GET /api/operator/bookings` — returns only own trains' bookings (PERM-02)
- [ ] `GET /api/admin/users` — lists all users with roles
- [ ] `PUT /api/admin/users/:id/role` — changes role to passenger/operator/admin
- [ ] `POST /api/admin/stations` — creates station with unique code
- [ ] `PUT /api/admin/stations/:id` — updates station
- [ ] `DELETE /api/admin/stations/:id` — deletes station (400 if has schedules)
- [ ] `GET /api/admin/reports` — returns booking/payment statistics in BDT
- [ ] `GET /api/admin/dashboard` — returns platform statistics
- [ ] `POST /api/payment/ipn` — validates IPN, confirms/failed booking, seats updated
- [ ] HTTP 200 always returned to SSLCommerz for acknowledgment
- [ ] No card data stored anywhere

---

## Milestone 4 — Frontend: Public Pages & Passenger Dashboard

**Objective:** Implement public pages, auth pages, and passenger dashboard — the complete passenger booking flow UI.

**Tasks and Subtasks:**

| ID | Task | Path |
|----|------|------|
| M4-01 | Home & train search | `/` |
| M4-02 | Train detail & seat map | `/trains/[id]` |
| M4-03 | Login | `/auth/login` |
| M4-04 | Register | `/auth/register` |
| M4-05 | Google callback | `/auth/callback/google` |
| M4-06 | Sign out | `/auth/signout` |
| M4-07 | Passenger dashboard | `/dashboard/passenger` |
| M4-08 | My bookings | `/dashboard/passenger/bookings` |
| M4-09 | Booking detail | `/dashboard/passenger/bookings/[id]` |
| M4-10 | Profile | `/dashboard/passenger/profile` |

**Dependencies:** M2 (Backend APIs for auth, public, passenger complete)

**Expected Deliverables:**
- 10 frontend pages (Next.js App Router)
- Responsive UI (Tailwind CSS + shadcn UI)
- API client integration with BetterAuth session
- Seat map UI showing available/booked only (no lock state)
- Payment redirect to SSLCommerz sandbox
- "Payment processing" page while awaiting IPN

**Acceptance Criteria:**
- AC-SRCH-01 to AC-SRCH-02 (Search UI)
- AC-SEAT-01 (Seat map UI)
- AC-BK-01 (Booking creation UI)
- AC-PAY-01 to AC-PAY-04 (Payment initiation, redirect, processing page, IPN not trusted)
- AC-DB-PAX-01 to AC-DB-PAX-03 (Passenger dashboard UI)
- AC-UI-01 (Responsive on mobile ≥320px and desktop ≥1024px)

**Completion Checklist:**
- [ ] Home page with search form (source, dest, date)
- [ ] Search results page with trains, time, fare, seat availability
- [ ] Train detail page with seat map (available/booked)
- [ ] Login and Register pages (BetterAuth)
- [ ] Passenger dashboard with my bookings list
- [ ] Booking detail page
- [ ] Profile page
- [ ] Payment redirect to SSLCommerz sandbox
- [ ] "Payment processing" page
- [ ] Responsive layout on mobile and desktop
- [ ] No card data fields on any page

---

## Milestone 5 — Frontend: Operator & Admin Dashboards

**Objective:** Implement operator and admin dashboards for train/schedule management and platform oversight.

**Tasks and Subtasks:**

| ID | Task | Path |
|----|------|------|
| M5-01 | Operator dashboard | `/dashboard/operator` |
| M5-02 | Train management | `/dashboard/operator/trains` |
| M5-03 | Train detail | `/dashboard/operator/trains/[id]` |
| M5-04 | Schedule management | `/dashboard/operator/schedules` |
| M5-05 | Schedule detail | `/dashboard/operator/schedules/[id]` |
| M5-06 | Operator bookings | `/dashboard/operator/bookings` |
| M5-07 | Admin dashboard | `/dashboard/admin` |
| M5-08 | User management | `/dashboard/admin/users` |
| M5-09 | User detail | `/dashboard/admin/users/[id]` |
| M5-10 | Station management | `/dashboard/admin/stations` |
| M5-11 | Station detail | `/dashboard/admin/stations/[id]` |
| M5-12 | Reports | `/dashboard/admin/reports` |

**Dependencies:** M3 (Operator, Admin, Payment IPN APIs complete), M4 (Frontend foundation)

**Expected Deliverables:**
- 12 frontend pages
- Operator can manage own trains, schedules, fares
- Operator can view bookings for own trains only
- Admin can manage users, roles, stations
- Admin can view reports and dashboard stats
- Role-based navigation (passenger/operator/admin see different dashboards)

**Acceptance Criteria:**
- AC-DB-OP-01 to AC-DB-OP-05 (Operator dashboard UI)
- AC-DB-AD-01 to AC-DB-AD-07 (Admin dashboard UI)
- AC-CRIT-04 (Role-based access: 403 for cross-role)
- AC-UI-01 (Responsive on mobile and desktop)

**Completion Checklist:**
- [ ] Operator dashboard with own trains/schedules overview
- [ ] Train create/update form with coach layout
- [ ] Schedule create/update form with route, times, fare
- [ ] Operator bookings list (own trains only)
- [ ] Admin dashboard with platform statistics
- [ ] User management with role assignment
- [ ] Station create/update/delete
- [ ] Reports page with booking/payment statistics
- [ ] Role-based redirects after login
- [ ] 403 handling for unauthorized role access

---

## Milestone 6 — Payment Integration & IPN (Frontend + Backend Completion)

**Objective:** Complete the end-to-end SSLCommerz sandbox payment flow with server-to-server IPN validation.

**Tasks and Subtasks:**

| ID | Task | Description |
|----|------|-------------|
| M6-01 | SSLCommerz initiation service | Server calls SSLCommerz sandbox API, returns session URL |
| M6-02 | Payment record creation | Save `payments` record (`status="initiated"`) before redirect |
| M6-03 | Client redirect to checkout | Redirect passenger to SSLCommerz sandbox URL |
| M6-04 | IPN webhook endpoint | `/api/payment/ipn` receives server-to-server callback |
| M6-05 | IPN validation | Validate transaction ID, amount, status against SSLCommerz validation API |
| M6-06 | Booking state transitions | On success: booking `confirmed`, seats `booked`. On fail/cancel: booking `failed`, seats remain `available` |
| M6-07 | Payment processing UI | Client shows "Payment processing" page while awaiting IPN |
| M6-08 | Refund message UI | Show "Your money will be refunded in 48 hours" when seat unavailable after payment initiation |

**Dependencies:** M2 (Payment initiate API), M4 (Passenger payment UI), M3 (IPN API)

**Expected Deliverables:**
- Complete payment flow: booking → payment initiate → SSLCommerz checkout → IPN → booking confirmation
- IPN-only booking confirmation (no client-side redirect trust)
- No card data stored or logged

**Acceptance Criteria:**
- AC-PAY-01 to AC-PAY-05 (All payment scenarios)
- AC-CRIT-02 (Booking confirms only after IPN)
- AC-CRIT-03 (Seat unavailable → failed + 48-hour refund message)
- AC-PAY-04 (Client-side return URL not trusted)

**Completion Checklist:**
- [ ] Payment initiation creates `payments` record before redirect
- [ ] Client redirected to SSLCommerz sandbox checkout URL
- [ ] IPN webhook receives and validates SSLCommerz callback
- [ ] Valid success IPN → booking `confirmed`, seats `booked`, `bookedBy` set
- [ ] Fail/cancel IPN → booking `failed`, seats remain `available`
- [ ] HTTP 200 always returned to SSLCommerz for acknowledgment
- [ ] "Payment processing" page shown while awaiting IPN
- [ ] 48-hour refund message shown when seat unavailable
- [ ] No card number, CVV, or expiry stored or logged

---

## Milestone 7 — Testing & QA

**Objective:** Validate all acceptance criteria before release.

**Tasks and Subtasks:**

| ID | Task | Description |
|----|------|-------------|
| M7-01 | Unit tests | Validate individual API endpoint logic (validation, errors, role checks) |
| M7-02 | Integration tests | Test full flows: search → seat map → booking → payment → IPN |
| M7-03 | Role-based access tests | Verify 403 for cross-role access (PERM-02, PERM-03) |
| M7-04 | Concurrency tests | Simulate simultaneous seat booking (atomic check) |
| M7-05 | Payment flow tests | Test IPN success, fail, cancel scenarios in sandbox |
| M7-06 | Responsive UI tests | Verify layouts on mobile (≥320px) and desktop (≥1024px) |
| M7-07 | Acceptance criteria validation | Map each AC-* to test results |

**Dependencies:** M5 (Operator & Admin dashboards complete), M6 (Payment integration complete)

**Expected Deliverables:**
- Test results for all AC-* criteria
- Bug fixes from testing
- Signed-off acceptance criteria

**Acceptance Criteria:**
- All AC-* in `docs/acceptance/` validated and passed
- No double-booking of same seat (concurrency test)
- No booking confirmed without IPN (payment flow test)
- No cross-role access (role-based access test)
- UI renders correctly on mobile and desktop

**Completion Checklist:**
- [ ] Unit tests pass for all 23 API endpoints
- [ ] Integration tests pass for full booking flow
- [ ] Role-based access: 403 for cross-role, 401 for unauthenticated
- [ ] Concurrency: no double-booking under simultaneous requests
- [ ] Payment: IPN success/fail/cancel handled correctly
- [ ] Responsive: no layout breaks on mobile/desktop
- [ ] All AC-* criteria signed off

---

## Milestone 8 — Deployment & Release

**Objective:** Deploy to Vercel and release MVP to users.

**Tasks and Subtasks:**

| ID | Task | Description |
|----|------|-------------|
| M8-01 | Vercel project setup | Create Vercel projects for client + server |
| M8-02 | Environment variables | Configure production `.env` (never committed) |
| M8-03 | Deploy server | Deploy `/server` as Vercel API functions or Node service |
| M8-04 | Deploy client | Deploy `/client` as Next.js app on Vercel |
| M8-05 | Configure CORS for production | Update CORS to production client URL |
| M8-06 | Smoke test production | Verify critical paths in production environment |
| M8-07 | Release MVP | Make application available to users |

**Dependencies:** M7 (Testing complete)

**Expected Deliverables:**
- Production deployment on Vercel
- MVP publicly accessible
- Production environment variables configured

**Acceptance Criteria:**
- Production smoke tests pass
- SSLCommerz sandbox credentials configured
- `.env` not committed to repository
- Critical paths work: search, book, pay (sandbox), IPN

**Completion Checklist:**
- [ ] Vercel projects created for client + server
- [ ] Production `.env` configured (not committed)
- [ ] Server deployed to Vercel
- [ ] Client deployed to Vercel
- [ ] CORS configured for production client URL
- [ ] Production smoke test passes (search, booking, payment sandbox)
- [ ] MVP released to users

---

## MVP Priority Summary

| Milestone | MVP Feature | Priority |
|-----------|-------------|----------|
| M0 | Planning docs | ✅ Complete |
| M1 | Foundation (DB, Auth, Env) | P0 — Blocks everything |
| M2 | Auth, Public search, Passenger booking | P0 — Core booking flow |
| M3 | Operator, Admin, Payment IPN | P0 — Core booking flow completion |
| M4 | Public & Passenger frontend | P0 — Core booking flow UI |
| M5 | Operator & Admin frontend | P1 — Management dashboards |
| M6 | Payment integration & IPN | P0 — Payment confirmation |
| M7 | Testing & QA | P0 — Quality gate |
| M8 | Deployment & Release | P0 — Go live |

**Postponed (Not in MVP — Future Milestones):**
- Seat locking / temporary hold
- Cancel & refund
- Automatic refund execution
- Mobile apps
- Production SSLCommerz
- CI/CD pipeline, PR gates, ADR process
- Email/SMS notifications

---

**No code written. These milestones are derived exclusively from approved project documents. Nothing is invented.**
