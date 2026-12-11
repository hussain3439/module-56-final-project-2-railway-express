# Railway Express — MVP Scope

**Source:** `docs/project-brief.md`  
**Status:** Planning only. Zero code written.

---

## 1. MVP Features (In Scope)

1. **Train search** — by source station, destination station, and travel date.
2. **Seat map view** — available vs booked seats per schedule and date (no temporary lock).
3. **Booking creation** — passenger details, atomic seat check, status `pending` → `confirmed`/`failed`, unique PNR.
4. **Payment** — SSLCommerz sandbox with server-to-server IPN validation; booking confirms only after IPN.
5. **Passenger dashboard** — view own bookings and profile.
6. **Operator dashboard** — manage trains, schedules, fares; view bookings for own trains.
7. **Admin dashboard** — manage users, role assignment, station management, reports.
8. **Authentication** — email/password + Google via BetterAuth.
9. **Responsive web UI** — mobile-first, works on desktop.

---

## 2. MVP Exclusions (Out of Scope / Postponed)

| Item | Status | Reason |
|------|--------|--------|
| Seat locking / temporary hold | Postponed to Later | Not needed for MVP; atomic check suffices. |
| Cancel & refund (user-initiated) | Postponed to Later | Not needed for MVP. |
| Refund message for ticket unavailability | In scope (MVP) | If ticket becomes unavailable after payment initiation (someone else booked first), UI shows: "Your money will be refunded in 48 hours." Automatic refund execution is future work. |
| Mobile apps | Excluded | Web only. |
| Mongoose | Excluded | Native MongoDB driver only. |
| CI/CD pipeline, PR gates, ADR process | Excluded | Minimal tooling. |
| Partial payments, dynamic pricing | Excluded | Fixed fare only. |
| Multi-currency, international payments | Excluded | BDT only. |
| Email/SMS notifications | Excluded | Beyond auth only. |
| Production SSLCommerz | Excluded | Sandbox only for MVP. |

---

## 3. MoSCoW Priorities

| Priority | Item | Rationale |
|----------|------|-----------|
| **Must** | Authentication (email/password + Google) | Core to role-based access. |
| **Must** | Train search (source, dest, date) | Core passenger feature. |
| **Must** | Seat map view (available/booked) | Core booking flow visibility. |
| **Must** | Atomic seat check at booking time | Prevents double-booking. |
| **Must** | Booking creation with `pending` status + unique PNR | Core transaction record. |
| **Must** | SSLCommerz sandbox payment initiation | Required for payment flow. |
| **Must** | IPN server-to-server validation before confirmation | Hard rule; prevents unpaid bookings. |
| **Must** | Role-based access (Passenger/Operator/Admin) | Core security model. |
| **Must** | Passenger dashboard (own bookings, profile) | Core user feature. |
| **Must** | Operator dashboard (trains, schedules, fares) | Core operator feature. |
| **Must** | Admin dashboard (users, roles, stations, reports) | Core admin feature. |
| **Must** | Responsive web UI | Agreed constraint. |
| **Should** | Profile update (name, phone) | Useful but not core to booking flow. |
| **Could** | Admin station management UI | Confirmed as Admin responsibility. |
| **Won't (Later)** | Seat locking / temporary hold | Postponed per scope decision. |
| **Won't (Later)** | Cancel & refund | Postponed per scope decision. |
| **Won't** | Mobile apps | Web only. |
| **Won't** | Mongoose | Native driver only. |
| **Won't** | CI/CD, PR gates, ADR process | Minimal tooling. |
| **Won't** | Production SSLCommerz | Sandbox only for MVP. |
| **Won't** | Email/SMS beyond auth | Out of MVP scope. |
