# Railway Express — Development Roadmap

**Source:** `docs/project-brief.md`, `docs/requirements.md`, `docs/mvp-scope.md`, `docs/requirements/srs.md`, `docs/database-design.md`, `docs/database-indexes.md`, `docs/architecture.md`, `docs/user-journey.md`, `docs/acceptance/`, `PLANNING_AND_ARCHITECTURE.md`, `AGENTS.md`  
**Status:** Planning only. Zero code written. Zero dependencies installed.  
**Constraint:** Roadmap design only. No application code implementation.  
**Repo:** Single repository — `/client` (Next.js) + `/server` (Express)  
**Deployment:** Express on Vercel, Frontend on Vercel, MongoDB Atlas

---

## 0. Overview

This roadmap separates **Planning**, **Implementation**, and **Release** activities. All decisions are derived exclusively from approved project documents. Nothing is invented.

**Guiding constraints (approved):**
- JavaScript only (no TypeScript)
- MongoDB native driver only (no Mongoose)
- BetterAuth for authentication (email/password + Google)
- SSLCommerz sandbox for payments
- Express on Vercel, Next.js on Vercel
- Single repo: `/client` + `/server`
- Minimal tooling: no CI/CD, no PR gates, no ADR/RFC process, no infra folder
- Web only, responsive (mobile-first)
- No card data persisted
- Booking confirms only after IPN validation
- `.env` never committed; `.env.example` committed with placeholders
- Seat locking, cancel & refund are postponed to Later

---

## 1. Development Phases

### Phase 0 — Planning & Documentation (Current State)

**Objective:** Finalize all planning artifacts before any code is written.

**Activities:**
- Project brief, requirements, SRS, MVP scope
- Database design, indexes, architecture
- API documentation (`docs/api-documentation.md`)
- Acceptance criteria (`docs/acceptance/`)
- User journeys, page list

**Dependencies:** None (foundational)

**Deliverables:** All docs in `docs/` folder completed and approved

**Status:** ✅ Complete (planning phase)

---

### Phase 1 — Foundation & Infrastructure

**Objective:** Set up the repository skeleton, environment configuration, database connection, and auth foundation without implementing business features.

**Activities:**
| ID | Task | Description |
|----|------|-------------|
| P1-01 | Initialize repository | Create root `package.json`, `.gitignore`, `.env.example`, `README.md` |
| P1-02 | Create folder structure | `/client` (Next.js App Router) + `/server` (Express on Vercel) |
| P1-03 | Configure environment | `.env.example` with placeholder keys for MongoDB Atlas, BetterAuth, SSLCommerz sandbox |
| P1-04 | Set up MongoDB Atlas connection | `/server/src/config/` — native MongoDB driver connection (no Mongoose) |
| P1-05 | Install BetterAuth | Configure BetterAuth in `/server` for email/password + Google |
| P1-06 | Create database collections & indexes | `users`, `stations`, `trains`, `schedules`, `seats`, `bookings`, `payments` + unique/compound indexes per `docs/database-indexes.md` |
| P1-07 | Configure CORS | Allow client origin (`localhost:3000` dev, Vercel production) |

**Dependencies:**
- P1-01 → P1-02 → P1-03 → P1-04 → P1-05 → P1-06 → P1-07

**Deliverables:** Empty repo structure, DB connection, BetterAuth configured, collections + indexes created

---

### Phase 2 — Core Backend APIs (Implementation)

**Objective:** Implement all REST API endpoints per `docs/api-documentation.md` with role-based access control.

**Activities:**

**2.1 — Auth Module (BetterAuth-owned)**
| ID | Task | Endpoint | Role |
|----|------|----------|------|
| P2-01 | Register endpoint | `POST /auth/signup` | Public |
| P2-02 | Signin endpoint | `POST /auth/signin` | Public |
| P2-03 | Google callback | `GET /auth/callback/google` | Public |
| P2-04 | Signout endpoint | `POST /auth/signout` | Any authenticated |

**2.2 — Public Module**
| ID | Task | Endpoint | Role |
|----|------|----------|------|
| P2-05 | List stations | `GET /api/stations` | Public |
| P2-06 | Search trains | `GET /api/trains/search` | Public |
| P2-07 | Seat map | `GET /api/trains/:id/seats` | Public |

**2.3 — Passenger Module**
| ID | Task | Endpoint | Role |
|----|------|----------|------|
| P2-08 | Create booking | `POST /api/bookings` | passenger |
| P2-09 | List my bookings | `GET /api/bookings` | passenger |
| P2-10 | Booking detail | `GET /api/bookings/:id` | passenger |
| P2-11 | Initiate payment | `POST /api/payment/initiate` | passenger |
| P2-12 | User profile | `GET /api/user/profile` | Any authenticated |

**2.4 — Operator Module**
| ID | Task | Endpoint | Role |
|----|------|----------|------|
| P2-13 | Create train | `POST /api/operator/trains` | operator |
| P2-14 | Update train | `PUT /api/operator/trains/:id` | operator |
| P2-15 | Create schedule | `POST /api/operator/schedules` | operator |
| P2-16 | Update schedule | `PUT /api/operator/schedules/:id` | operator |
| P2-17 | Operator bookings | `GET /api/operator/bookings` | operator |

**2.5 — Admin Module**
| ID | Task | Endpoint | Role |
|----|------|----------|------|
| P2-18 | List users | `GET /api/admin/users` | admin |
| P2-19 | Change user role | `PUT /api/admin/users/:id/role` | admin |
| P2-20 | Create station | `POST /api/admin/stations` | admin |
| P2-21 | Update station | `PUT /api/admin/stations/:id` | admin |
| P2-22 | Delete station | `DELETE /api/admin/stations/:id` | admin |
| P2-23 | Reports | `GET /api/admin/reports` | admin |
| P2-24 | Dashboard stats | `GET /api/admin/dashboard` | admin |

**2.6 — Payment IPN Module**
| ID | Task | Endpoint | Role |
|----|------|----------|------|
| P2-25 | IPN webhook | `POST /api/payment/ipn` | Public (SSLCommerz server) |

**Dependencies:**
- P1-04 (DB connection) → P2-01…P2-25
- P1-05 (BetterAuth) → P2-01…P2-04
- P2-05…P2-07 depend on P1-06 (collections)
- P2-08 (booking) depends on P2-05…P2-07 (search/seat data)
- P2-11 (payment initiate) depends on P2-08 (booking creation)
- P2-25 (IPN) depends on P2-11 (payment records)

**Deliverables:** All 23 API endpoints implemented with validation, error handling, role middleware

---

### Phase 3 — Frontend Implementation (Implementation)

**Objective:** Implement all 22 application pages per `docs/page-list.md` and `docs/user-journey.md`.

**Activities:**

**3.1 — Public Pages**
| ID | Task | Path |
|----|------|------|
| P3-01 | Home & train search | `/` |
| P3-02 | Train detail & seat map | `/trains/[id]` |
| P3-03 | Login | `/auth/login` |
| P3-04 | Register | `/auth/register` |

**3.2 — Auth Callback Pages**
| ID | Task | Path |
|----|------|------|
| P3-05 | Google callback | `/auth/callback/google` |
| P3-06 | Sign out | `/auth/signout` |

**3.3 — Passenger Pages**
| ID | Task | Path |
|----|------|------|
| P3-07 | Passenger dashboard | `/dashboard/passenger` |
| P3-08 | My bookings | `/dashboard/passenger/bookings` |
| P3-09 | Booking detail | `/dashboard/passenger/bookings/[id]` |
| P3-10 | Profile | `/dashboard/passenger/profile` |

**3.4 — Operator Pages**
| ID | Task | Path |
|----|------|------|
| P3-11 | Operator dashboard | `/dashboard/operator` |
| P3-12 | Train management | `/dashboard/operator/trains` |
| P3-13 | Train detail | `/dashboard/operator/trains/[id]` |
| P3-14 | Schedule management | `/dashboard/operator/schedules` |
| P3-15 | Schedule detail | `/dashboard/operator/schedules/[id]` |
| P3-16 | Operator bookings | `/dashboard/operator/bookings` |

**3.5 — Admin Pages**
| ID | Task | Path |
|----|------|------|
| P3-17 | Admin dashboard | `/dashboard/admin` |
| P3-18 | User management | `/dashboard/admin/users` |
| P3-19 | User detail | `/dashboard/admin/users/[id]` |
| P3-20 | Station management | `/dashboard/admin/stations` |
| P3-21 | Station detail | `/dashboard/admin/stations/[id]` |
| P3-22 | Reports | `/dashboard/admin/reports` |

**Dependencies:**
- P2-05…P2-25 (APIs) → P3-01…P3-22 (frontend consumes APIs)
- P1-05 (BetterAuth) → P3-03…P3-06 (auth pages)
- P3-01 depends on P2-05, P2-06
- P3-02 depends on P2-07
- P3-07…P3-10 depend on P2-08…P2-12
- P3-11…P3-16 depend on P2-13…P2-17
- P3-17…P3-22 depend on P2-18…P2-24

**Deliverables:** 22 responsive pages, API client integration, auth state management

---

### Phase 4 — Payment Integration & IPN (Implementation)

**Objective:** Complete SSLCommerz sandbox payment flow with server-to-server IPN validation.

**Activities:**
| ID | Task | Description |
|----|------|-------------|
| P4-01 | SSLCommerz initiation service | Server calls SSLCommerz sandbox API, returns session URL |
| P4-02 | Payment record creation | Save `payments` record (`status="initiated"`) before redirect |
| P4-03 | Client redirect to checkout | Redirect passenger to SSLCommerz sandbox URL |
| P4-04 | IPN webhook endpoint | `/api/payment/ipn` receives server-to-server callback |
| P4-05 | IPN validation | Validate transaction ID, amount, status against SSLCommerz validation API |
| P4-06 | Booking state transitions | On success: booking `confirmed`, seats `booked`. On fail/cancel: booking `failed`, seats remain `available` |
| P4-07 | Payment processing UI | Client shows "Payment processing" page while awaiting IPN |
| P4-08 | Refund message UI | Show "Your money will be refunded in 48 hours" when seat unavailable after payment initiation |

**Dependencies:**
- P2-11 (payment initiate API) → P4-01…P4-03
- P2-25 (IPN API) → P4-04…P4-06
- P3-09 (booking detail page) → P4-07, P4-08

**Deliverables:** End-to-end payment flow (sandbox), IPN-only booking confirmation, no card data stored

---

### Phase 5 — Testing & QA (Implementation)

**Objective:** Validate all acceptance criteria in `docs/acceptance/` before release.

**Activities:**
| ID | Task | Description |
|----|------|-------------|
| P5-01 | Unit tests | Validate individual API endpoint logic (validation, errors, role checks) |
| P5-02 | Integration tests | Test full flows: search → seat map → booking → payment → IPN |
| P5-03 | Role-based access tests | Verify 403 for cross-role access (PERM-02, PERM-03) |
| P5-04 | Concurrency tests | Simulate simultaneous seat booking (atomic check) |
| P5-05 | Payment flow tests | Test IPN success, fail, cancel scenarios in sandbox |
| P5-06 | Responsive UI tests | Verify layouts on mobile (≥320px) and desktop (≥1024px) |
| P5-07 | Acceptance criteria validation | Map each AC-* to test results |

**Dependencies:**
- P2-01…P2-25, P3-01…P3-22, P4-01…P4-08 → P5-01…P5-07

**Deliverables:** Test results, acceptance criteria sign-off, bug fixes

---

### Phase 6 — Deployment & Release (Release)

**Objective:** Deploy to Vercel and release MVP to users.

**Activities:**
| ID | Task | Description |
|----|------|-------------|
| P6-01 | Vercel project setup | Create Vercel projects for client + server |
| P6-02 | Environment variables | Configure production `.env` (never committed) |
| P6-03 | Deploy server (Express on Vercel) | Deploy `/server` as Vercel API functions or Node service |
| P6-04 | Deploy client (Next.js on Vercel) | Deploy `/client` as Next.js app |
| P6-05 | Configure CORS for production | Update CORS to production client URL |
| P6-06 | Smoke test production | Verify critical paths in production environment |
| P6-07 | Release MVP | Make application available to users |

**Dependencies:**
- P5-01…P5-07 (testing complete) → P6-01…P6-07

**Deliverables:** Production deployment, MVP release

---

## 2. Task Dependencies

```
Phase 0 (Planning)
    ↓
Phase 1 (Foundation)
    P1-01 → P1-02 → P1-03 → P1-04 → P1-05 → P1-06 → P1-07
    ↓
Phase 2 (Backend APIs)
    P1-04, P1-05 → P2-01…P2-04 (Auth)
    P1-06 → P2-05…P2-07 (Public)
    P2-05…P2-07 → P2-08 (Booking needs search/seat data)
    P2-08 → P2-11 (Payment needs booking)
    P2-11 → P2-25 (IPN needs payment records)
    ↓
Phase 3 (Frontend)
    P2-01…P2-25 → P3-01…P3-22 (All pages consume APIs)
    ↓
Phase 4 (Payment Integration)
    P2-11, P2-25 → P4-01…P4-08
    ↓
Phase 5 (Testing)
    P2-01…P2-25, P3-01…P3-22, P4-01…P4-08 → P5-01…P5-07
    ↓
Phase 6 (Release)
    P5-01…P5-07 → P6-01…P6-07
```

**Critical dependency chain:**
`P1-06 (DB indexes)` → `P2-08 (atomic booking)` → `P2-11 (payment initiate)` → `P2-25 (IPN)` → `P4-06 (booking confirmation)`

---

## 3. Implementation Sequence

**Recommended order of execution (top to bottom):**

1. **Phase 0** — Planning docs (already complete)
2. **Phase 1** — Repo setup, DB connection, BetterAuth, collections + indexes
3. **Phase 2** — Backend APIs in this order:
   - Auth (P2-01…P2-04)
   - Public (P2-05…P2-07)
   - Passenger booking (P2-08…P2-12)
   - Operator (P2-13…P2-17)
   - Admin (P2-18…P2-24)
   - Payment IPN (P2-25)
4. **Phase 3** — Frontend pages in this order:
   - Public pages (P3-01…P3-04)
   - Auth pages (P3-05…P3-06)
   - Passenger pages (P3-07…P3-10)
   - Operator pages (P3-11…P3-16)
   - Admin pages (P3-17…P3-22)
5. **Phase 4** — Payment integration (P4-01…P4-08)
6. **Phase 5** — Testing & QA (P5-01…P5-07)
7. **Phase 6** — Deployment & release (P6-01…P6-07)

---

## 4. Critical Engineering Priorities

These are non-negotiable per approved hard rules and constraints:

| Priority | Rule | Source |
|----------|------|--------|
| P-01 | **No Mongoose** — Native MongoDB driver only | AGENTS.md Hard Rule 1, NF-04 |
| P-02 | **No card data stored** — Never log or persist card numbers, CVV, expiry | AGENTS.md Hard Rule 2, PAY-07, NF-06 |
| P-03 | **Booking confirms only after IPN** — Never mark paid on client-side redirect alone | AGENTS.md Hard Rule 3, BK-03, NF-07 |
| P-04 | **SSLCommerz sandbox first** — No production credentials in MVP | AGENTS.md Hard Rule 4, NF-08 |
| P-05 | **BetterAuth owns credentials** — `users` collection stores only `role` | AGENTS.md Hard Rule 5, AUTH-06 |
| P-06 | **Atomic seat check** — `findOneAndUpdate` where `status="available"`; no seat locking in MVP | AGENTS.md Hard Rule 6, SEAT-02 |
| P-07 | **Web only, responsive** — No mobile apps | AGENTS.md Hard Rule 7, NF-01, NF-02 |
| P-08 | **Minimal tooling** — No CI/CD, no PR gates, no ADR, no infra folder | AGENTS.md Hard Rule 8, NF-10 |
| P-09 | **`.env` never committed** — `.env.example` with placeholders only | AGENTS.md Environment, NF-11 |

**Top 3 engineering risks to mitigate:**
1. **Double-booking race condition** — Mitigated by atomic `findOneAndUpdate` at booking time (P-06)
2. **Premature booking confirmation** — Mitigated by IPN-only confirmation (P-03)
3. **Role escalation** — Mitigated by Express middleware checking `user.role` on all protected routes (PERM-01)

---

## 5. Testing & Deployment Stages

### 5.1 Testing Stages

| Stage | Scope | Entry Criteria | Exit Criteria |
|-------|-------|----------------|---------------|
| **Unit Testing** | Individual API endpoints, validation logic, error responses | Phase 2 complete | All endpoint unit tests pass |
| **Integration Testing** | Full flows: search → seat map → booking → payment → IPN | Phase 2 + Phase 3 complete | End-to-end flows work in sandbox |
| **Role-Based Access Testing** | 403 for cross-role, 401 for unauthenticated, PERM-02/PERM-03 | Phase 2 complete | No unauthorized access possible |
| **Concurrency Testing** | Simultaneous seat booking by multiple users | Phase 2 complete | No double-booking of same seat |
| **Payment Flow Testing** | IPN success, fail, cancel scenarios (SSLCommerz sandbox) | Phase 4 complete | Booking state matches IPN outcome |
| **Responsive UI Testing** | Mobile (≥320px) and desktop (≥1024px) | Phase 3 complete | No layout breaks on target viewports |
| **Acceptance Criteria Validation** | Map each AC-* in `docs/acceptance/` to test results | Phase 5 stages complete | All AC-* signed off |

### 5.2 Deployment Stages

| Stage | Environment | Activity | Approval Gate |
|-------|-------------|----------|---------------|
| **Dev** | Localhost | Client: `localhost:3000`, Server: `localhost:5000` | P1-01…P1-07 complete |
| **Staging** | Vercel preview | Deploy preview URLs, smoke test | Phase 2 + Phase 3 complete |
| **Production** | Vercel production | Deploy client + server, configure prod `.env` | Phase 5 complete (all tests pass) |

### 5.3 Release Activities

- **Pre-release:** Final smoke test on production, verify `.env` not committed, verify SSLCommerz sandbox credentials configured
- **Release:** Make application publicly accessible
- **Post-release:** Monitor for booking confirmation failures, IPN delays, and double-booking incidents (no automated rollback process per minimal tooling constraint)

---

**No code written. This roadmap is derived exclusively from approved project documents. Nothing is invented.**
