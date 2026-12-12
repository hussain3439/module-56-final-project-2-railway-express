# Railway Express — Acceptance Criteria

**Source:** `docs/project-brief.md`, `docs/requirements.md`, `docs/mvp-scope.md`, `docs/requirements/srs.md`, `docs/database-design.md`, `docs/architecture.md`, `docs/user-journey.md`, `docs/api-documentation.md`  
**Status:** Planning only. Zero code written. Zero dependencies installed.  
**Constraint:** Acceptance criteria design only. No application code implementation.  
**MVP Scope:** 9 features — train search, seat map view, booking creation, SSLCommerz payment with IPN, passenger dashboard, operator dashboard, admin dashboard, authentication, responsive web UI.

Ei document-ti choto choto module-e bibhagito. Protiti module alada file-e ase:

| Module | File | Features Covered |
|--------|------|------------------|
| Authentication | [`authentication.md`](authentication.md) | Register, signin (email/password + Google), signout, protected routes |
| Train Search | [`train-search.md`](train-search.md) | List stations, search trains by source/dest/date |
| Seat Map | [`seat-map.md`](seat-map.md) | Available vs booked seats per schedule & date |
| Booking | [`booking.md`](booking.md) | Create booking, atomic seat check, unique PNR |
| Payment (SSLCommerz IPN) | [`payment.md`](payment.md) | Payment initiation, IPN success/fail, no card data |
| Passenger Dashboard | [`passenger-dashboard.md`](passenger-dashboard.md) | Own bookings, booking detail, profile |
| Operator Dashboard | [`operator-dashboard.md`](operator-dashboard.md) | Manage trains, schedules, view own bookings |
| Admin Dashboard | [`admin-dashboard.md`](admin-dashboard.md) | Users, roles, stations, reports, stats |
| Responsive UI | [`responsive-ui.md`](responsive-ui.md) | Mobile + desktop layout |
| Critical Scenarios | [`critical-scenarios.md`](critical-scenarios.md) | Double-booking, IPN-only confirmation, refund message, role enforcement |
| Out of Scope | [`out-of-scope.md`](out-of-scope.md) | Postponed / excluded features |

**Total: 9 MVP features | 23 acceptance criteria (AC-*)**

---

## Quick Navigation

- **Passenger flow:** `authentication.md` → `train-search.md` → `seat-map.md` → `booking.md` → `payment.md` → `passenger-dashboard.md`
- **Operator flow:** `authentication.md` → `operator-dashboard.md`
- **Admin flow:** `authentication.md` → `admin-dashboard.md`
- **Critical edge cases:** `critical-scenarios.md`

---

**No code written. These acceptance criteria are derived exclusively from approved project documents. Nothing is invented.**
