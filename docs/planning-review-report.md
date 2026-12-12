# Railway Express — Final Planning Audit Report

**Audit Date:** Part of planning phase (pre-implementation)  
**Auditor:** Senior Software Architect & Agile Project Manager  
**Scope:** All planning documents in `docs/` + `AGENTS.md`  
**Status:** Zero code written. Zero dependencies installed.

---

## Executive Summary

The planning documentation is **comprehensive, internally consistent, and well-structured**. All major artifacts (requirements, SRS, MVP scope, user journeys, use cases, acceptance criteria, architecture, database design, API documentation, roadmap, milestones, checklist, product backlog, development plan, execution timeline) are present and aligned. The project derives exclusively from approved source documents with nothing invented.

**However, there are Critical gaps that must be resolved before development can begin.** The most significant is the **missing seat population process** — nothing defines how seat documents get created when an operator creates a schedule, yet the seat map endpoint depends on pre-existing seat documents.

**Final Status: READY WITH CONDITIONS**

---

## 1. Document Completeness & Consistency

### Documents Present (16 total)

| Document | Status | Completeness |
|----------|--------|--------------|
| `AGENTS.md` | Present | Complete |
| `docs/project-brief.md` | Present | Complete |
| `docs/mvp-scope.md` | Present | Complete |
| `docs/requirements.md` | Present | Complete |
| `docs/requirements/srs.md` | Present | Complete |
| `docs/user-journey.md` | Present | Complete |
| `docs/page-list.md` | Present | Complete (22 pages) |
| `docs/architecture.md` | Present | Complete |
| `docs/technology-stack.md` | Present | Complete |
| `docs/database-design.md` | Present | Complete |
| `docs/database-indexes.md` | Present | Complete |
| `docs/api-documentation.md` | Present | Complete (23 endpoints) |
| `docs/acceptance/` (12 files) | Present | Complete |
| `docs/use-case-specification.md` | Present | Complete (25 UCs) |
| `docs/roadmap.md` | Present | Complete (6 phases) |
| `docs/milestones.md` | Present | Complete (8 milestones) |
| `docs/development-checklist.md` | Present | Complete |
| `docs/product-backlog.md` | Present | Complete (7 epics, 29 stories) |
| `docs/development-plan.md` | Present | Complete (8 phases) |
| `docs/execution-timeline.md` | Present | Complete (16 weeks provisional) |

### Consistency Assessment

| Area | Consistent? | Details |
|------|-------------|---------|
| Requirements ↔ SRS | ✅ Yes | All AUTH/SRCH/SEAT/BK/PAY/DB IDs match across both docs |
| SRS ↔ Use Cases | ✅ Yes | All 25 UCs trace to requirement IDs; traceability table complete |
| Use Cases ↔ API Docs | ✅ Yes | 25 UCs map to 23 endpoints; some UCs share endpoints (expected) |
| API Docs ↔ Database Design | ✅ Yes | All endpoint field types match collection schemas |
| Database ↔ Indexes | ✅ Yes | All unique/compound indexes justified and match collection fields |
| Page List ↔ Milestones | ✅ Yes | All 22 pages covered across M4 and M5 |
| Milestones ↔ Roadmap | ✅ Yes | 8 milestones align with 6 phases |
| Backlog ↔ Phases | ✅ Yes | 29 stories distributed across 8 phases |
| Acceptance Criteria ↔ Use Cases | ✅ Yes | All AC-* criteria map to UC IDs |

**No inconsistencies found between document layers.**

---

## 2. Issues by Severity

### Critical (Must Resolve Before Development)

| ID | Issue | Description | Impact |
|----|-------|-------------|--------|
| **C-01** | **No seat population process** | When an operator creates a schedule (UC-16 / M3-03), no process or endpoint exists to generate seat documents for that schedule + travel date. The seat map endpoint (UC-07 / `GET /api/trains/:id/seats`) expects seats to already exist for `scheduleId + travelDate`, but nothing creates them. Without pre-populated seats, the seat map will always be empty and bookings will fail. | Blocks the entire booking flow. Cannot search, view seats, or book without seat documents. |
| **C-02** | **Unresolved deployment model** | `UQ-01` / `AMB-02` / `AMB-API-02` / `MDA-01`: Whether Express runs as Vercel API functions or a separate Node service is undecided. This affects URL prefix, route registration, `/server` structure, and Vercel config (`vercel.json`). | Affects how routes are registered, how the server is deployed, and CORS configuration. Must be decided before M1-02/M1-07. |
| **C-03** | **Unresolved role sync timing** | `UQ-06` / `AMB-06` / `MDA-06`: How the `role` field syncs with BetterAuth user creation is undecided (webhook vs manual). When a user registers, when does the `users` collection document get created? Without this, new users may not have a role document, breaking `PERM-01/02/03` authorization. | Blocks authentication flow. New users cannot be authorized until role is synced. |
| **C-04** | **Unresolved pending booking reconciliation** | `UQ-05` / `AMB-05` / `MDA-05`: What happens to `pending` bookings if IPN never arrives (SSLCommerz outage, user closes browser) is undecided. Bookings could remain `pending` indefinitely with seats locked as `booked`. | Blocks payment flow integrity. No reconciliation path for stuck bookings. |

### High (Should Resolve Before Development)

| ID | Issue | Description | Impact |
|----|-------|-------------|--------|
| **H-01** | **Unresolved train number & station code formats** | `UQ-02` / `AMB-02` / `AMB-API-03` / `MDA-02`: No specific format (length, pattern, regex) defined for `trainNumber` or `stations.code`. | Affects validation in `POST /api/operator/trains`, `POST /api/admin/stations`, and search endpoints. Developers will invent formats, risking inconsistency. |
| **H-02** | **Unresolved max seats per booking** | `UQ-04` / `AMB-04` / `MDA-04`: No limit defined on how many seats a passenger can book at once. | Affects `POST /api/bookings` request body validation. No guard against booking 100 seats at once. |
| **H-03** | **Unresolved admin approval for schedules** | `UQ-03` / `AMB-03` / `MDA-03`: Whether operator-created schedules require admin approval before appearing in search is undecided. | Affects schedule visibility logic in `GET /api/trains/search` and `POST /api/operator/schedules`. |
| **H-04** | **Milestone duplication: M3 vs M6** | `M3` includes IPN webhook (M3-13) and `M6` duplicates IPN webhook (M6-04), payment initiation (M6-01/M6-02 duplicates M2-11), and client redirect (M6-03 duplicates part of M2-11/M4). | Confusing milestone boundaries. Work is split across milestones that should be contiguous. |
| **H-05** | **No seat inventory pre-population strategy** | Database design says "One seat document per schedule-run per travel date" and "Pre-populated inventory" but does not define when or how seats are created relative to schedule creation and travel dates. | Related to C-01. Developers won't know whether to generate seats for all future dates at schedule creation, or on-demand when a date is requested. |

### Medium (Resolve Before or During Early Development)

| ID | Issue | Description | Impact |
|----|-------|-------------|--------|
| **M-01** | **No explicit `pending` booking cleanup** | Cancel/refund is postponed, but there's no process for abandoned `pending` bookings (user initiates payment but never completes). Seats remain `booked` indefinitely. | Related to C-04. Inventory leakage over time. |
| **M-02** | **No API versioning strategy** | Single API version assumed. No versioning in URL (`/v1/`) or headers. | Minor for MVP, but could cause breaking changes later. |
| **M-03** | **No session timeout configuration** | BetterAuth session expiry not defined in any document. | Minor. BetterAuth defaults will apply. |

### Low (Nice to Have)

| ID | Issue | Description | Impact |
|----|-------|-------------|--------|
| **L-01** | **No explicit error logging standard** | Documents say "Never log card data" (PAY-07, NF-06) but don't define what IS safe to log. | Low. Developers will use common sense. |

---

## 3. Use Case & Acceptance Criteria Coverage

### Use Case Coverage (25 UCs)

| UC Module | Count | Coverage Status |
|-----------|-------|-----------------|
| Authentication | UC-01…UC-04, UC-13 | ✅ Complete |
| Public (Search & Seat) | UC-05…UC-07 | ✅ Complete |
| Passenger (Booking & Payment) | UC-08…UC-12 | ✅ Complete |
| Operator | UC-14…UC-18 | ✅ Complete |
| Admin | UC-19…UC-25 | ✅ Complete |

**All 25 use cases are fully specified** with preconditions, triggers, main/alternative/exception flows, postconditions, and related requirements.

### Acceptance Criteria Coverage (12 files in `docs/acceptance/`)

| File | Coverage |
|------|----------|
| `index.md` | Master index with all module links |
| `authentication.md` | AC-AUTH-01…05 |
| `train-search.md` | AC-SRCH-01…02 |
| `seat-map.md` | AC-SEAT-01 |
| `booking.md` | AC-BK-01 |
| `payment.md` | AC-PAY-01…05 |
| `passenger-dashboard.md` | AC-DB-PAX-01…03 |
| `operator-dashboard.md` | AC-DB-OP-01…05 |
| `admin-dashboard.md` | AC-DB-AD-01…07 |
| `responsive-ui.md` | AC-UI-01 |
| `critical-scenarios.md` | AC-CRIT-01…04 |
| `out-of-scope.md` | Postponed features |

**All acceptance criteria are present and mapped to use cases.** No gaps.

### Traceability Verification

| Requirement ID | Covered by UC | Covered by AC | Verified |
|---------------|---------------|---------------|----------|
| AUTH-01…06 | UC-01…04, UC-13 | AC-AUTH-01…05 | ✅ |
| SRCH-01…02 | UC-05…06 | AC-SRCH-01…02 | ✅ |
| SEAT-01…02 | UC-07, UC-08 | AC-SEAT-01, AC-BK-01 | ✅ |
| BK-01…04 | UC-08, UC-10 | AC-BK-01, AC-CRIT-02 | ✅ |
| PAY-01…09 | UC-09, UC-10 | AC-PAY-01…05, AC-CRIT-02…03 | ✅ |
| DB-01…04 | UC-11…13, UC-18…25 | AC-DB-PAX-01…03, AC-DB-OP-01…05, AC-DB-AD-01…07, AC-UI-01 | ✅ |
| PERM-01…03 | All role-scoped UCs | AC-CRIT-04 | ✅ |
| BR-01…05 | All UCs | Multiple AC files | ✅ |

**Full traceability confirmed.** No requirement is uncovered.

---

## 4. Architecture, Database, & API Alignment

### Architecture → Database Alignment ✅

| Architecture Collection | Database Design Collection | Match? |
|------------------------|---------------------------|--------|
| `users` (role only) | `users` (_id, role, timestamps) | ✅ |
| `stations` | `stations` (_id, code, name, city) | ✅ |
| `trains` (with coachLayout) | `trains` (full schema) | ✅ |
| `schedules` | `schedules` (full schema) | ✅ |
| `seats` (available/booked) | `seats` (status, bookedBy) | ✅ |
| `bookings` (pending/confirmed/failed) | `bookings` (full schema) | ✅ |
| `payments` | `payments` (full schema) | ✅ |

### Database → API Alignment ✅

| Collection | API Endpoints Using It | Match? |
|------------|----------------------|--------|
| `users` | `/auth/*`, `/api/user/profile`, `/api/admin/users/*` | ✅ |
| `stations` | `/api/stations`, `/api/operator/schedules`, `/api/admin/stations/*` | ✅ |
| `trains` | `/api/operator/trains/*`, `/api/operator/schedules` | ✅ |
| `schedules` | `/api/trains/search`, `/api/trains/:id/seats`, `/api/operator/schedules/*`, `/api/operator/bookings` | ✅ |
| `seats` | `/api/trains/:id/seats`, `/api/bookings` (atomic check) | ✅ |
| `bookings` | `/api/bookings`, `/api/bookings/:id`, `/api/payment/initiate`, `/api/operator/bookings`, `/api/admin/reports` | ✅ |
| `payments` | `/api/payment/initiate`, `/api/payment/ipn`, `/api/admin/reports` | ✅ |

### API → Use Case Alignment ✅

All 23 endpoints map to 25 use cases (some UCs share endpoints). No endpoint is undocumented. No use case lacks an endpoint.

**Conclusion: Architecture, database, and APIs are fully aligned. No misalignments found.**

---

## 5. Development Sequence Correctness

### Current Recommended Sequence (from roadmap.md)

1. Phase 0 — Planning (complete)
2. Phase 1 — Foundation (repo, DB, BetterAuth, collections, indexes)
3. Phase 2 — Backend APIs (auth → public → passenger → operator → admin → IPN)
4. Phase 3 — Frontend (public → auth → passenger → operator → admin)
5. Phase 4 — Payment Integration (SSLCommerz + IPN)
6. Phase 5 — Testing & QA
7. Phase 6 — Deployment & Release

### Sequence Issues Found

| Issue | Description | Severity |
|-------|-------------|----------|
| **S-01** | Seat population has no defined phase or task | The seat population process (needed for UC-07 and UC-08) is not assigned to any phase. It should be part of Phase 1 (when collections are created) or Phase 2 (when schedule API is built). | **Critical** (same as C-01) |
| **S-02** | Phase 4 (Payment Integration) comes after Phase 3 (Frontend) | Frontend payment pages (Phase 4) are built before IPN backend (Phase 5). This is acceptable IF API contracts are frozen, but the end-to-end flow cannot be tested until Phase 5. | **Medium** (workable with frozen API contracts) |
| **S-03** | Milestone M6 duplicates M2/M3 work | M6-01/M6-02 duplicate M2-11 (payment initiate), M6-04 duplicates M3-13 (IPN webhook). | **High** (confusing milestone boundaries) |
| **S-04** | Role sync timing (C-03) not assigned to any phase | No phase defines when/how `users` collection documents are created after BetterAuth registration. | **Critical** (same as C-03) |

---

## 6. Task Dependencies — First, Parallel, Dependent

### Must Happen First (Sequential Chain)

```
M1-02 (Folder structure)
  → M1-04 (MongoDB connection)
    → M1-06 (Collections + indexes)
      → M2-05…M2-07 (Public APIs: stations, search, seats)
        → M2-08 (Booking with atomic seat check)
          → M2-11 (Payment initiate)
            → M3-13 / M6-04 (IPN webhook)
              → End-to-end booking confirmation
```

Also:
```
M1-05 (BetterAuth)
  → M2-01…M2-04 (Auth APIs)
    → All protected routes
```

### Can Run in Parallel

| Parallel Pair | Rationale |
|--------------|-----------|
| M1-04 (DB connection) + M1-05 (BetterAuth) | Independent infrastructure setup |
| M2-05…M2-07 (Public APIs) + M2-01…M2-04 (Auth APIs) | Different endpoint sets, no dependency between them |
| M3-01…M2-05 (Operator APIs) + M3-06…M3-12 (Admin APIs) | Different role scopes, no dependency between operator and admin |
| Phase 4 (Passenger Frontend) + Phase 6 backend prep (Operator/Admin APIs) | Different page sets, different API consumers |
| Unit tests (T-51) + Implementation (T-01…T-46) | Tests can be written alongside code (TDD) |
| Frontend public pages + Backend operator/admin APIs | Different layers, different API contracts |

### Dependent Tasks (Cannot Start Until Predecessor Complete)

| Dependent Task | Predecessor | Reason |
|---------------|-------------|--------|
| `GET /api/trains/search` | Collections + indexes exist | Needs `schedules`, `trains`, `seats` collections |
| `POST /api/bookings` | `GET /api/trains/search` + `GET /api/trains/:id/seats` | Needs schedule and seat data to validate against |
| `POST /api/payment/initiate` | `POST /api/bookings` | Needs a pending `bookingId` |
| `POST /api/payment/ipn` | `POST /api/payment/initiate` | Needs a `payments` record with `status=initiated` |
| Frontend passenger pages | Passenger backend APIs | Needs `POST /api/bookings`, `GET /api/bookings`, etc. |
| Frontend operator pages | Operator backend APIs | Needs `POST /api/operator/trains`, etc. |
| Frontend admin pages | Admin backend APIs | Needs `GET /api/admin/users`, etc. |

---

## 7. Milestone & Roadmap Realism

### Strengths

- **8 milestones** are well-scoped and map cleanly to 6 roadmap phases.
- **MVP prioritization is correct**: Core booking flow (search → seat → book → pay) is delivered in M1–M4/M6 before operator/admin dashboards (M5).
- **Each milestone has**: Objective, tasks, dependencies, deliverables, acceptance criteria, completion checklist.
- **No over-commitment**: Each milestone is achievable in 1–2 weeks for a solo developer.
- **Testing is a dedicated milestone** (M7), not an afterthought.
- **Deployment is a dedicated milestone** (M8), not mixed with development.

### Concerns

| Concern | Description | Severity |
|---------|-------------|----------|
| M6 duplicates M2/M3 | Payment initiation and IPN appear in both M2/M3 and M6. | High (H-04) |
| Seat population unassigned | No milestone owns seat document creation. | Critical (C-01) |
| Role sync unassigned | No milestone owns role document creation after registration. | Critical (C-03) |
| 16-week timeline is provisional | No team capacity data; all estimates are provisional. | Medium (acknowledged in development-plan.md) |

---

## 8. Is the Project Ready for Development?

**Status: READY WITH CONDITIONS**

The planning documentation is excellent — comprehensive, consistent, traceable, and well-organized. However, **4 Critical issues must be resolved before writing code**:

1. **C-01: Seat population process** — Define how/when seat documents are created for schedules.
2. **C-02: Deployment model** — Vercel API functions vs separate Node service.
3. **C-03: Role sync timing** — How `role` document is created after BetterAuth registration.
4. **C-04: Pending booking reconciliation** — What happens to stuck `pending` bookings.

Plus **1 High issue (H-04: Milestone duplication)** that should be cleaned up.

Once these are resolved, the project is fully ready for development.

---

## 9. Recommended Step-by-Step Development Sequence

### Step 0: Resolve Critical Decisions (Before M1)

1. Decide Express deployment model (Vercel API functions vs separate Node service) — resolves C-02
2. Define role sync mechanism (BetterAuth webhook vs manual creation) — resolves C-03
3. Define seat population strategy (when/how seats are created for schedules) — resolves C-01
4. Define pending booking reconciliation policy — resolves C-04
5. Define train number and station code formats — resolves H-01
6. Define max seats per booking — resolves H-02
7. Define admin approval requirement for schedules — resolves H-03
8. Clean up milestone duplication (merge M6 into M2/M3 or clarify boundaries) — resolves H-04

### Step 1: M1 — Foundation (Weeks 1–2)

1. Initialize repository (`package.json`, `.gitignore`, `.env.example`, `README.md`)
2. Create `/client` and `/server` folder structure
3. Configure `.env.example` with placeholder keys
4. Set up MongoDB Atlas connection (native driver)
5. Install and configure BetterAuth (email/password + Google)
6. Create all 7 collections with indexes
7. Configure CORS
8. **Create seat population process** (resolves C-01)

### Step 2: M2 — Backend APIs: Auth, Public, Passenger Booking (Weeks 3–6)

1. Implement auth endpoints (`/auth/signup`, `/auth/signin`, `/auth/callback/google`, `/auth/signout`)
2. Implement role-based access middleware
3. Implement public endpoints (`GET /api/stations`, `GET /api/trains/search`, `GET /api/trains/:id/seats`)
4. Implement passenger booking endpoint (`POST /api/bookings` with atomic seat check)
5. Implement passenger read endpoints (`GET /api/bookings`, `GET /api/bookings/:id`)
6. Implement payment initiate (`POST /api/payment/initiate`)
7. Implement profile endpoint (`GET /api/user/profile`)

### Step 3: M4 — Frontend: Public & Passenger (Weeks 7–8)

*(Can start once M2 public + booking APIs are stable)*

1. Build responsive layout shell
2. Build home/search page
3. Build train detail & seat map page
4. Build login/register pages
5. Build passenger dashboard pages (dashboard, my bookings, booking detail, profile)
6. Build payment redirect UI

### Step 4: M3 — Backend APIs: Operator, Admin, Payment IPN (Weeks 9–10)

*(Can partially parallel with M4 frontend)*

1. Implement operator train CRUD (`POST/PUT /api/operator/trains`)
2. Implement operator schedule CRUD (`POST/PUT /api/operator/schedules`)
3. Implement operator bookings (`GET /api/operator/bookings`)
4. Implement admin user/role/station CRUD
5. Implement admin reports and dashboard
6. Implement IPN webhook (`POST /api/payment/ipn`)
7. Implement booking state transitions based on IPN

### Step 5: M5 — Frontend: Operator & Admin (Weeks 11–12)

1. Build operator dashboard pages
2. Build admin dashboard pages
3. Implement role-based navigation and redirects
4. Implement 403 handling

### Step 6: M6 — Payment Integration & IPN Completion (Week 13)

*(Fills gap between M2 payment initiate and M3 IPN)*

1. Wire up SSLCommerz initiation service end-to-end
2. Test IPN webhook with SSLCommerz sandbox
3. Verify booking state transitions (pending → confirmed/failed)
4. Implement "Payment processing" UI
5. Implement 48-hour refund message UI

### Step 7: M7 — Testing & QA (Week 14)

1. Unit tests for all 23 endpoints
2. Integration tests (full booking flow)
3. Role-based access tests (401/403)
4. Concurrency tests (double-booking prevention)
5. Payment flow tests (IPN success/fail/cancel)
6. Responsive UI tests
7. Acceptance criteria sign-off

### Step 8: M8 — Deployment & Release (Week 15–16)

1. Create Vercel projects
2. Configure production `.env`
3. Deploy server and client
4. Configure production CORS
5. Production smoke test
6. Release MVP

---

## 10. Unresolved Decisions (Must Be Made Before Development)

| ID | Decision | Options | Affects |
|----|----------|---------|---------|
| UD-01 | Express deployment model on Vercel | API functions vs separate Node service | `/server` structure, Vercel config, URL prefix, route registration |
| UD-02 | Train number and station code formats | Specific regex/length rules | Validation in train/station endpoints |
| UD-03 | Admin approval for operator schedules | Required vs auto-publish | Schedule visibility in search |
| UD-04 | Max seats per booking | Numeric limit | Booking validation |
| UD-05 | Pending booking without IPN | Manual reconciliation vs auto-fail | Admin ops, payment reconciliation |
| UD-06 | Role sync with BetterAuth | Webhook vs manual | Auth flow, user document creation |
| UD-07 | Refund execution mechanism | Manual vs automatic | Future work (not MVP) — document as out of scope |

---

## 11. What to Fix Before Starting Development

### Immediate (Block Development)

1. **Define seat population process** — Create a specification for how seat documents are generated when schedules are created and for specific travel dates. Add this to `docs/database-design.md` or create a new `docs/seat-population.md`.
2. **Decide deployment model** — Choose Vercel API functions or separate Node service. Update `docs/technology-stack.md` and `AGENTS.md`.
3. **Decide role sync mechanism** — Choose webhook or manual role creation after BetterAuth registration. Document in `docs/architecture.md` §4.1.
4. **Decide pending booking reconciliation** — Define what happens to `pending` bookings when IPN never arrives. Document in `docs/architecture.md` §5.2 or `docs/mvp-scope.md`.
5. **Clean up milestone duplication** — Review `docs/milestones.md` M3 vs M6 overlap. Either merge payment work into one milestone or clearly separate concerns.

### Soon (Before or During Early Phase 1)

6. **Define train number/station code formats** — Add validation rules to `docs/database-design.md` §2.2/2.3.
7. **Define max seats per booking** — Add to booking validation rules in `docs/api-documentation.md` §4.1.
8. **Define admin approval for schedules** — Add to schedule visibility logic in `docs/architecture.md` or `docs/mvp-scope.md`.

---

## 12. Final Status

**READY WITH CONDITIONS**

The planning documentation is thorough, consistent, and traceable across all layers (requirements → use cases → acceptance criteria → architecture → database → API → backlog → phases → milestones). The project is well-positioned for development.

**However, 4 Critical issues (C-01 through C-04) must be resolved before writing code.** These are not documentation gaps — they are genuine design gaps that would cause rework or blocked development if discovered during implementation. Once resolved, and the milestone duplication (H-04) is cleaned up, the project can proceed to `M1 — Foundation` with confidence.

**No code has been written. This audit is based exclusively on the planning documents present in the repository.**
