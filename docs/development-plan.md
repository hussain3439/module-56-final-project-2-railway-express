# Railway Express — Development Plan

**Source:** `docs/mvp-scope.md`, `docs/product-backlog.md`, `docs/milestones.md`, `docs/roadmap.md`, `docs/architecture.md`  
**Status:** Planning only. Zero code written. Zero dependencies installed.  
**Constraint:** Development planning only. No application code implementation.  
**Provisional:** Team size, capacity, and project start date are **unknown**. All phase dates and capacity assumptions are provisional.

---

## Phase Duration

**Proposed: 2 weeks per phase** (provisional — subject to team capacity confirmation)

## Team Capacity

**Not documented.** No team size, availability, or capacity information is available in approved project documents. Phase commitments are therefore provisional and should be adjusted once team capacity is known.

---

## Phase Sequence

| Phase | Goal | Included Story IDs | Included Task IDs | Expected Deliverables | Exit Criteria |
|--------|------|-------------------|-------------------|----------------------|---------------|
| **Phase 1** | Foundation & Authentication | US-01, US-02, US-03, US-04, US-05, US-06 | T-01, T-02, T-03, T-04, T-05, T-06, T-07, T-47, T-48, T-49 | Repo initialized; MongoDB connection; BetterAuth configured; collections + indexes; auth middleware; login/register pages; responsive layout shell; API client | All auth APIs return correct responses; role middleware blocks unauthorized access; login/register pages render; `.env.example` committed, `.env` gitignored |
| **Phase 2** | Train Discovery (Public) | US-07, US-08, US-09 | T-08, T-09, T-10, T-11, T-12 | Stations list API; train search API with seat availability; seat map API; home/search page; train detail + seat map page | Search returns trains with time/fare/seat availability; seat map shows available/booked; source==dest returns 400 |
| **Phase 3** | Booking Backend + Passenger Dashboard Backend | US-10, US-14, US-15, US-16 | T-13, T-20, T-21, T-22 | Booking creation with atomic seat check; own bookings list; booking detail; profile API | Atomic seat check prevents double-booking; PNR unique; PERM-03 enforced (passenger sees own bookings only) |
| **Phase 4** | Passenger Frontend | US-10, US-14, US-15, US-16 (frontend portions) | T-18, T-19, T-23, T-24, T-25, T-26 | Booking confirmation page; payment redirect UI; payment processing page; passenger dashboard; my bookings; booking detail; profile | Passenger can complete booking flow up to payment redirect; own bookings visible; profile displays |
| **Phase 5** | Payment Integration & IPN | US-11, US-12, US-13 | T-14, T-15, T-16, T-17 | SSLCommerz initiation; IPN webhook; booking state transitions; 48-hour refund message | IPN success → booking confirmed; IPN fail → booking failed; HTTP 200 always returned to SSLCommerz; no card data stored |
| **Phase 6** | Operator & Admin Dashboards | US-17, US-18, US-19, US-20, US-21, US-22, US-23, US-24, US-25, US-26, US-27, US-28 | T-27, T-28, T-29, T-30, T-31, T-32, T-33, T-34, T-35, T-36, T-37, T-38, T-39, T-40, T-41, T-42, T-43, T-44, T-45, T-46 | Operator: train/schedule CRUD, own bookings; Admin: users, roles, stations CRUD, reports, dashboard | Operator can only access own trains/bookings (PERM-02); Admin can manage users/roles/stations (PERM-01) |
| **Phase 7** | Testing & QA | All (testing stories) | T-51, T-52, T-53, T-54, T-55, T-56, T-57 | Unit test results; integration test results; role-based access test results; concurrency test results; payment flow test results; responsive UI test results; AC sign-off | All AC-* criteria in `docs/acceptance/` validated; no double-booking; no booking confirmed without IPN; no cross-role access |
| **Phase 8** | Deployment & Release | All (deployment stories) | T-58, T-59, T-60, T-61, T-62, T-63 | Vercel deployment (client + server); production `.env` configured; CORS configured; production smoke test passed; MVP released | Production smoke test passes; `.env` not committed; critical paths work (search, book, pay sandbox, IPN) |

**Total Phases: 8** (provisional)

---

## Phase Dependencies

```
Phase 1 (Foundation & Auth)
    ↓
Phase 2 (Train Discovery) — depends on Phase 1 APIs
    ↓
Phase 3 (Booking Backend) — depends on Phase 1, Phase 2
    ↓
Phase 4 (Passenger Frontend) — depends on Phase 3 APIs
    ↓
Phase 5 (Payment Integration) — depends on Phase 3 booking API
    ↓
Phase 6 (Operator & Admin) — depends on Phase 1 auth, Phase 2 public data
    ↓
Phase 7 (Testing) — depends on all development phases complete
    ↓
Phase 8 (Deployment) — depends on Phase 7 test sign-off
```

**Critical Path:** Phase 1 → Phase 2 → Phase 3 → Phase 5 (payment) → Phase 7 → Phase 8

---

## Phase Capacity Notes

- Each phase assumes a **single developer or small team** (solo project per `docs/project-brief.md`).
- No CI/CD, no PR gates, no ADR process (NF-10) — phase reviews are informal.
- Story points per phase are provisional; velocity is unknown.
- Recommended phase commitment: ~12-15 points per phase for a solo developer (provisional).

---

**No code written. This development plan is derived exclusively from approved project documents. Nothing is invented.**
