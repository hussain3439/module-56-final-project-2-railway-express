# Railway Express — Project Brief

**Status:** Planning only. Zero code written.

---

## 1. Purpose and Vision

Railway Express is a web application that lets passengers search trains, view seat availability, book seats, and pay online. Train operators manage their trains, schedules, and fares. Platform admins manage users, roles, stations, and reports.

Vision: A simple, responsive railway booking platform where passengers can confirm tickets securely and operators can manage inventory without complexity.

---

## 2. Core Problems Being Solved

| Problem | How the MVP Addresses It |
|---------|--------------------------|
| Passengers cannot easily see which seats are available on a train for a given date. | Seat map view showing available vs booked seats per schedule and date. |
| Passengers need a secure way to pay and confirm a booking. | SSLCommerz sandbox payment with server-to-server IPN validation before booking confirmation. |
| Operators need to manage their own trains, schedules, and fares. | Operator dashboard with full CRUD for trains, schedules, and fares. |
| Admins need to control user access and oversee the platform. | Admin dashboard for user management, role assignment, station management, and reports. |
| Double-booking of the same seat must be prevented. | Atomic database check at booking time: a seat already marked `booked` cannot be booked again. |
| Card data must never be stored by the platform. | SSLCommerz handles payment; platform stores only transaction ID and result. |

---

## 3. Target Users

| User Type | Who They Are | What They Do |
|-----------|--------------|--------------|
| **Passenger** | Individual traveler | Searches trains, selects seats, books, pays, views own bookings and profile. |
| **Operator** | Railway/train service operator | Manages trains, coach layouts, schedules, routes, and fares; views bookings for own trains. |
| **Admin** | Platform administrator | Manages users, assigns roles, manages stations, views reports and dashboard stats. |

---

## 4. Expected User Experience

- **Web only, responsive:** Works on mobile and desktop. No mobile apps.
- **Fast search:** Passenger enters source, destination, and date to see available trains with time, fare, and seat availability.
- **Clear seat selection:** Visual seat map shows which seats are available or booked.
- **Secure payment:** Redirect to SSLCommerz sandbox checkout. Booking confirms only after server-side IPN validation — never on client-side redirect alone.
- **Role-based dashboards:** After login, each user sees only the features relevant to their role (passenger, operator, or admin).
- **No card data on platform:** Users never enter card details on Railway Express; payment happens on SSLCommerz.

---

## 5. Project Goals and Boundaries

### Goals (MVP)
- Search trains by source, destination, and date.
- View seat availability per schedule and date.
- Create bookings with atomic seat-check (no double-booking).
- Pay via SSLCommerz sandbox with IPN validation.
- View own bookings and profile (passenger).
- Manage trains, schedules, and fares (operator).
- Manage users, roles, stations, and view reports (admin).
- Authenticate with email/password or Google via BetterAuth.

### Boundaries (Out of MVP)
- No seat locking/temporary hold (postponed).
- No cancel or refund (postponed).
- No mobile apps.
- No Mongoose (native MongoDB driver only).
- No CI/CD, PR gates, or ADR process.
- No production SSLCommerz (sandbox only).
- No email/SMS beyond authentication.
- No dynamic pricing or multi-currency.

---

## 6. Assumptions

- Solo personal project; no team coordination or deadline pressure.
- Small scale; no high-concurrency performance requirements.
- No compliance rules (GDPR, PCI-DSS scope beyond offloading card handling).
- Currency: BDT.
- MongoDB Atlas for database.
- Vercel for deployment (frontend + Express).
- JavaScript implementation.
- BetterAuth owns user credentials; our database stores only `role`.

---

## 7. Missing Information (Needs Your Input)

| # | Question | Why It Matters |
|---|----------|----------------|
| UQ-01 | Will Express run as Vercel API functions or a separate Node service on Vercel? | Affects deployment config. |
| UQ-02 | Are there specific train number or station code formats? | Affects validation rules. |
| UQ-03 | Should operator-created schedules require admin approval before appearing in search? | Affects schedule visibility logic. |
| UQ-04 | Is there a limit on seats a passenger can book at once? | Affects booking validation. |
| UQ-05 | What happens to a `pending` booking if IPN never arrives? | Affects reconciliation and admin ops. |
| UQ-06 | How is the `role` field synced with BetterAuth user creation? | Affects auth flow implementation. |

---

**No code written. This brief is derived from `PLANNING_AND_ARCHITECTURE.md`, `docs/REQUIREMENTS.md`, and `AGENTS.md`. Nothing is invented.**
