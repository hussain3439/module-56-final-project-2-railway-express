# Railway Express — Requirements

**Source:** `docs/project-brief.md`  
**Status:** Planning only. Zero code written.

---

## 1. Functional Requirements

### 1.1 Authentication
| ID | Requirement | Testable Condition |
|----|-------------|--------------------|
| AUTH-01 | Register with email/password via BetterAuth. | BetterAuth creates user; `users` collection gets `role` linked to that user id. |
| AUTH-02 | Sign in with email/password via BetterAuth. | Valid credentials return a session (JWT or cookie). |
| AUTH-03 | Sign in with Google via BetterAuth. | Google callback creates/links a BetterAuth user record. |
| AUTH-04 | Sign out. | Session invalidated. |
| AUTH-05 | Protected routes require valid session. | Unauthenticated requests to booking/dashboard routes return 401/redirect. |
| AUTH-06 | No `passwordHash` in our `users` collection. | Our `users` collection stores only `_id`, `role`, `createdAt`, `updatedAt`. BetterAuth owns credentials. |

### 1.2 Train Search (Public)
| ID | Requirement | Testable Condition |
|----|-------------|--------------------|
| SRCH-01 | Search trains by source, destination, date. | `GET /api/trains/search?source=&dest=&date=` returns schedules with time, fare, seat availability. |
| SRCH-02 | List stations. | `GET /api/stations` returns station records (`code`, `name`, `city`). |

### 1.3 Seat Selection & Inventory
| ID | Requirement | Testable Condition |
|----|-------------|--------------------|
| SEAT-01 | View seat map for a schedule on a travel date. | `GET /api/trains/:id/seats?date=` returns seats with status `available` or `booked`. |
| SEAT-02 | Atomic check at booking time — booked seat cannot be booked again. | `findOneAndUpdate` on `seats` where `status = "available"`; fails if already `booked`. |

### 1.4 Booking
| ID | Requirement | Testable Condition |
|----|-------------|--------------------|
| BK-01 | Create booking with passenger name, phone, seats, schedule, travel date, fare. | `bookings` record created with status `pending`, unique `pnr`, linked seats. |
| BK-02 | Booking status: `pending` → `confirmed` \| `failed`. | No `cancelled` status in MVP. |
| BK-03 | Booking confirms ONLY after SSLCommerz IPN validation. | `status` becomes `confirmed` only when server-side IPN validates success. |
| BK-04 | Unique PNR per booking. | `pnr` field is unique across all bookings. |

### 1.5 Payment (SSLCommerz Sandbox)
| ID | Requirement | Testable Condition |
|----|-------------|--------------------|
| PAY-01 | Initiate SSLCommerz payment for a pending booking. | Server returns session URL + `tran_id`. |
| PAY-02 | Save payment record before redirect. | `payments` record: `status="initiated"`, `sslcommerzTransactionId`, `amount`, `currency="BDT"`. |
| PAY-03 | Receive IPN webhook server-to-server. | `POST /api/payment/ipn` accepts SSLCommerz callback. |
| PAY-04 | Validate IPN against SSLCommerz validation API. | Server verifies transaction ID, amount, status before changing booking state. |
| PAY-05 | On valid success IPN: confirm booking, mark payment success, mark seats booked. | `bookings.status="confirmed"`, `payments.status="success"`, `seats.status="booked"`. |
| PAY-06 | On fail/cancel IPN: mark booking failed, seats remain available. | `bookings.status="failed"`, seats stay `available`. |
| PAY-07 | Never store card data. | No card number, CVV, or expiry in logs, database, or payloads. |
| PAY-08 | Client-side return URL not trusted. | Booking state changes only via IPN, not browser redirect. |
| PAY-09 | Show refund-in-48-hours message when ticket becomes unavailable after payment. | If seat is booked by another passenger before payment confirmation, UI displays: "Your money will be refunded in 48 hours." |

### 1.6 Dashboards
| ID | Requirement | Testable Condition |
|----|-------------|--------------------|
| DB-01 | Passenger dashboard: view own bookings and profile. | Passenger sees their bookings and profile details. |
| DB-02 | Operator dashboard: manage trains, schedules, fares. | Operator UI allows create/update train, schedule, fare. |
| DB-03 | Admin dashboard: user management, role assignment, station management, reports. | Admin UI allows list users, change roles, manage stations, view reports/stats. |
| DB-04 | Responsive web UI (mobile-first). | Layout adapts to mobile and desktop viewports. |

---

## 2. Non-Functional Requirements

| ID | Requirement |
|----|-------------|
| NF-01 | Web application only. No mobile apps. |
| NF-02 | Responsive design (mobile + desktop). |
| NF-03 | JavaScript implementation (Node.js + Next.js). |
| NF-04 | MongoDB Atlas with native driver only. No Mongoose. |
| NF-05 | Single repository: `/client` (Next.js) + `/server` (Express on Vercel). |
| NF-06 | No card data persisted or logged. |
| NF-07 | Booking confirms only after IPN validation. |
| NF-08 | SSLCommerz sandbox for MVP. |
| NF-09 | BetterAuth for authentication (email/password + Google). |
| NF-10 | Minimal tooling: no CI pipeline, no ADR/RFC process, no PR review gates, no infra folder. |
| NF-11 | `.env` never committed; `.env.example` committed with placeholders. |
| NF-12 | Small scale. No compliance rules beyond offloading card handling. |

---

## 3. Role-Specific Requirements

### Passenger
| ID | Requirement |
|----|-------------|
| P-01 | Search trains by source, destination, date. |
| P-02 | View seat map (available/booked) for a schedule and date. |
| P-03 | Book available seats with atomic check. |
| P-04 | Pay via SSLCommerz sandbox. |
| P-05 | View own bookings. |
| P-06 | View own profile. |
| P-07 | See refund message if ticket becomes unavailable after payment initiation. | If seat is booked by another passenger before payment confirmation, user sees message: "Your money will be refunded in 48 hours." |

### Operator
| ID | Requirement |
|----|-------------|
| O-01 | Create and update trains (including coach/seat layout). |
| O-02 | Create and update schedules (source, dest, times, running days, fare). |
| O-03 | View all bookings for trains operated by this operator. |
| O-04 | Cannot manage stations (Admin only). |

### Admin
| ID | Requirement |
|----|-------------|
| A-01 | List all users. |
| A-02 | Assign/change user roles (`passenger`, `operator`, `admin`). |
| A-03 | Create, update, delete stations. |
| A-04 | View booking/payment reports and dashboard stats. |

---

## 4. Missing Requirements

These are gaps identified from `docs/project-brief.md` that need input before implementation:

| # | Missing Item | Why It Matters |
|---|-------------|----------------|
| M-01 | Express deployment model on Vercel (API functions vs separate Node service). | Affects repo structure and deployment config. |
| M-02 | Train number and station code formats. | Affects validation rules. |
| M-03 | Whether operator schedules need admin approval before appearing in search. | Affects schedule visibility logic. |
| M-04 | Limit on seats a passenger can book at once. | Affects booking validation. |
| M-05 | Handling of `pending` bookings if IPN never arrives. | Affects reconciliation and admin ops. |
| M-06 | How `role` field syncs with BetterAuth user creation. | Affects auth flow implementation. |
| M-07 | Refund execution mechanism for 48-hour refund promise. | Manual vs automatic refund process needs definition for future implementation. |

---

## 5. Assumptions

Refer to `docs/project-brief.md` §6. Key assumptions:
- Solo personal project; small scale; no compliance rules.
- Currency: BDT. MongoDB Atlas. Vercel deployment. JavaScript.
- BetterAuth owns credentials; our `users` collection stores only `role`.
