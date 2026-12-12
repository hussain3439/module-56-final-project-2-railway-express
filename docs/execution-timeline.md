# Railway Express — Execution Timeline

**Source:** `docs/product-backlog.md`, `docs/development-plan.md`, `docs/milestones.md`, `docs/roadmap.md`  
**Status:** Planning only. Zero code written. Zero dependencies installed.  
**Constraint:** Timeline planning only. No application code implementation.  
**Provisional:** Project start date is **unknown**. Relative labels (Phase 1, Week 1) are used instead of calendar dates.

---

## Execution Sequence (Relative Timeline)

| Phase | No. | Weeks | Focus | Key Deliverables | Depends On |
|-------|--------|-------|-------|------------------|------------|
| Foundation | Phase 1 | Weeks 1-2 | Repo setup, DB, Auth, responsive shell | Repo structure, MongoDB connection, BetterAuth, auth middleware, login/register pages | None (M0 complete) |
| Discovery | Phase 2 | Weeks 3-4 | Public search & seat map | Stations API, search API, seat map API, search page, seat map page | Phase 1 |
| Booking Core | Phase 3 | Weeks 5-6 | Booking backend, passenger backend | Booking API (atomic check), own bookings API, booking detail API, profile API | Phase 1, Phase 2 |
| Passenger UI | Phase 4 | Weeks 7-8 | Passenger frontend pages | Booking confirmation, payment redirect, processing page, dashboard, my bookings, booking detail, profile | Phase 3 |
| Payment | Phase 5 | Weeks 9-10 | SSLCommerz integration & IPN | Payment initiation, IPN webhook, booking state transitions, refund message UI | Phase 3 |
| Management | Phase 6 | Weeks 11-12 | Operator & Admin dashboards | Train/schedule CRUD, operator bookings, user/role/station management, reports, dashboard | Phase 1, Phase 2 |
| Quality | Phase 7 | Weeks 13-14 | Testing & QA | Unit tests, integration tests, role-based tests, concurrency tests, payment tests, responsive tests, AC sign-off | All development phases |
| Release | Phase 8 | Weeks 15-16 | Deployment & release | Vercel deployment, prod `.env`, smoke test, MVP released | Phase 7 |

**Total Duration: 16 weeks (8 phases × 2 weeks) — provisional**

---

## Critical Path Tasks

The following tasks form the critical path — any delay here directly delays the MVP release:

| Task ID | Description | Phase | Why Critical |
|---------|-------------|--------|--------------|
| T-04 | MongoDB Atlas connection (native driver) | Phase 1 | All data access depends on this |
| T-05 | BetterAuth installation & configuration | Phase 1 | All authentication depends on this |
| T-13 | `POST /api/bookings` with atomic seat check | Phase 3 | Core booking flow; payment depends on this |
| T-14 | `POST /api/payment/initiate` (SSLCommerz API call) | Phase 5 | Payment flow cannot start without this |
| T-15 | `POST /api/payment/ipn` webhook with validation | Phase 5 | Booking confirmation is gated on IPN |
| T-57 | Acceptance criteria validation | Phase 7 | Release gate — all AC-* must pass |
| T-63 | Production smoke test | Phase 8 | Final gate before public release |

---

## Potential Blockers

| Blocker | Description | Affected Phase | Mitigation |
|---------|-------------|-----------------|------------|
| BD-01 | Express deployment model on Vercel (API functions vs separate Node service) unresolved | Phase 1, Phase 8 | Confirm deployment model before Phase 1; affects `/server` structure and Vercel config |
| BD-02 | Train number / station code formats unspecified | Phase 2, Phase 6 | Define validation rules before search/station implementation |
| BD-03 | Role sync timing with BetterAuth user creation unresolved | Phase 1 | Decide webhook vs manual role assignment before auth implementation |
| BD-04 | SSLCommerz sandbox IPN payload format unknown | Phase 5 | Obtain sandbox IPN documentation before webhook implementation |
| BD-05 | `pending` booking reconciliation if IPN never arrives | Phase 5, Phase 7 | Define handling (manual/admin check) since automatic refund is out of MVP |
| BD-06 | Team capacity unknown | All phases | Confirm team size and availability before committing to phase scope |

---

## Relationship Between Phases, Milestones, and Deliverables

| Milestone | Goal | Covered By | Key Deliverable |
|-----------|------|------------|-----------------|
| M0 — Planning (Complete) | All planning docs approved | Pre-Phase | `docs/` planning artifacts |
| M1 — Foundation | Repo, DB, Auth, Env | Phase 1 | Empty repo structure, DB connection, BetterAuth, collections + indexes |
| M2 — Backend: Auth, Public, Passenger Booking | Core booking APIs | Phase 1, Phase 2, Phase 3 | 12 API endpoints (auth, public, passenger) |
| M3 — Backend: Operator, Admin, Payment IPN | Management & payment APIs | Phase 5, Phase 6 | 13 API endpoints (operator, admin, IPN) |
| M4 — Frontend: Public & Passenger | Passenger booking flow UI | Phase 2, Phase 4, Phase 5 | 10 frontend pages (public + passenger) |
| M5 — Frontend: Operator & Admin | Management dashboards UI | Phase 6 | 12 frontend pages (operator + admin) |
| M6 — Payment Integration | End-to-end payment flow | Phase 5 | SSLCommerz sandbox + IPN validation working |
| M7 — Testing & QA | All AC-* validated | Phase 7 | Test results, bug fixes, AC sign-off |
| M8 — Deployment & Release | MVP publicly accessible | Phase 8 | Vercel deployment, production smoke test passed |

---

## Milestone-to-Phase Mapping

| Milestone | Phase(s) | Output |
|-----------|-----------|--------|
| M0 | — | Planning docs (complete) |
| M1 | Phase 1 | Foundation infrastructure |
| M2 | Phase 1, Phase 2, Phase 3 | Backend APIs: auth, public, passenger booking |
| M3 | Phase 5, Phase 6 | Backend APIs: operator, admin, IPN |
| M4 | Phase 2, Phase 4, Phase 5 | Frontend: public + passenger pages |
| M5 | Phase 6 | Frontend: operator + admin pages |
| M6 | Phase 5 | Payment integration complete |
| M7 | Phase 7 | Testing & QA sign-off |
| M8 | Phase 8 | Production release |

---

## Release Readiness Checklist

Before Phase 8 (Deployment), the following must be complete:
- [ ] All 29 user stories implemented and tested
- [ ] All 23 API endpoints functional with validation and error handling
- [ ] All 22 frontend pages responsive (mobile ≥320px, desktop ≥1024px)
- [ ] All acceptance criteria in `docs/acceptance/` signed off
- [ ] No double-booking under concurrent requests (concurrency test passed)
- [ ] No booking confirmed without IPN validation (payment flow test passed)
- [ ] No cross-role access (role-based access test passed)
- [ ] No card data stored or logged anywhere
- [ ] Production `.env` configured (not committed)
- [ ] SSLCommerz sandbox credentials configured
- [ ] CORS configured for production client URL
- [ ] Production smoke test passes (search, book, pay sandbox, IPN)

---

**No code written. This execution timeline is derived exclusively from approved project documents. Nothing is invented.**
