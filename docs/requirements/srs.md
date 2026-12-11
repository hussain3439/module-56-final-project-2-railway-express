# Railway Express — Software Requirements Specification (SRS)

**Source:** `docs/project-brief.md`, `docs/requirements.md`, `docs/mvp-scope.md`, `PLANNING_AND_ARCHITECTURE.md`, `AGENTS.md`  
**Status:** Planning only. Zero code written. Zero dependencies installed.

---

## 1. Introduction

This SRS consolidates all requirements for the Railway Express ticket booking system. It is derived exclusively from approved project documents. No requirements are invented. Ambiguities are flagged in Section 9 rather than assumed.

---

## 2. Functional Requirements

Each requirement has a unique ID and a measurable, testable condition.

### 2.1 Authentication (AUTH)

| ID | Requirement | Measurable / Testable Condition |
|----|-------------|---------------------------------|
| AUTH-01 | User registers with email/password via BetterAuth. | BetterAuth creates a user record; system `users` collection gains a `role` field linked to that user id. |
| AUTH-02 | User signs in with email/password via BetterAuth. | Valid credentials return a session (JWT or cookie per BetterAuth default). |
| AUTH-03 | User signs in with Google via BetterAuth. | Google callback creates or links a BetterAuth user record. |
| AUTH-04 | User signs out. | Session is invalidated; subsequent requests to protected routes return 401 or redirect. |
| AUTH-05 | Protected routes require a valid session. | Unauthenticated requests to `/api/bookings`, `/api/user/*`, `/api/operator/*`, `/api/admin/*` return HTTP 401 or redirect to login. |
| AUTH-06 | System `users` collection does not store `passwordHash`. | `users` collection contains only `_id`, `role`, `createdAt`, `updatedAt`. BetterAuth owns credentials. |

### 2.2 Train Search (SRCH)

| ID | Requirement | Measurable / Testable Condition |
|----|-------------|---------------------------------|
| SRCH-01 | Search trains by source station, destination station, and travel date. | `GET /api/trains/search?source=&dest=&date=` returns schedules with train time, fare, and seat availability. |
| SRCH-02 | List stations. | `GET /api/stations` returns station records with `code`, `name`, `city`. |

### 2.3 Seat Selection & Inventory (SEAT)

| ID | Requirement | Measurable / Testable Condition |
|----|-------------|---------------------------------|
| SEAT-01 | View seat map for a schedule on a travel date. | `GET /api/trains/:id/seats?date=` returns seats with status `available` or `booked`. |
| SEAT-02 | Atomic check at booking time — a booked seat cannot be booked again. | `findOneAndUpdate` on `seats` where `status = "available"` and `_id = selected seat`; update fails if seat is already `booked`. |

### 2.4 Booking (BK)

| ID | Requirement | Measurable / Testable Condition |
|----|-------------|---------------------------------|
| BK-01 | Create booking with passenger name, phone, seats, schedule, travel date, fare. | `bookings` record created with status `pending`, unique `pnr`, linked seats. |
| BK-02 | Booking status lifecycle: `pending` → `confirmed` \| `failed`. | No `cancelled` status exists in MVP. Status transitions only as defined. |
| BK-03 | Booking confirms ONLY after SSLCommerz IPN validation. | `bookings.status` becomes `confirmed` only when server-side IPN validates success. Client-side return URL alone never confirms. |
| BK-04 | Unique PNR per booking. | `pnr` field is unique across all bookings (database-level unique index). |

### 2.5 Payment (PAY)

| ID | Requirement | Measurable / Testable Condition |
|----|-------------|---------------------------------|
| PAY-01 | Initiate SSLCommerz payment for a pending booking. | Server calls SSLCommerz initiation API; returns session URL + `tran_id`. |
| PAY-02 | Save payment record before redirect. | `payments` record created: `status="initiated"`, `sslcommerzTransactionId`, `amount`, `currency="BDT"`. |
| PAY-03 | Receive IPN webhook server-to-server. | `POST /api/payment/ipn` endpoint accepts SSLCommerz callback. |
| PAY-04 | Validate IPN against SSLCommerz validation API. | Server verifies transaction ID, amount, and status before changing booking state. |
| PAY-05 | On valid success IPN: confirm booking, mark payment success, mark seats booked. | `bookings.status="confirmed"`, `payments.status="success"`, `seats.status="booked"`, `seats.bookedBy=userId`. |
| PAY-06 | On fail/cancel IPN: mark booking failed, seats remain available. | `bookings.status="failed"`, `payments.status="failed"`\|`"cancelled"`, seats stay `available`. |
| PAY-07 | Never store card data. | No card number, CVV, or expiry is written to logs, database, or payloads. Only SSLCommerz transaction ID and result are stored. |
| PAY-08 | Client-side return URL is not trusted. | Booking state changes only via IPN, not via browser redirect. |
| PAY-09 | Show refund-in-48-hours message when ticket becomes unavailable after payment initiation. | If seat is booked by another passenger before payment confirmation, UI displays: "Your money will be refunded in 48 hours." |

### 2.6 Dashboards (DB)

| ID | Requirement | Measurable / Testable Condition |
|----|-------------|---------------------------------|
| DB-01 | Passenger dashboard: view own bookings and profile. | Passenger sees list of bookings where `userId` matches their session, plus profile details. |
| DB-02 | Operator dashboard: manage trains, schedules, fares. | Operator UI allows create/update train, schedule, and fare. |
| DB-03 | Admin dashboard: user management, role assignment, station management, reports. | Admin UI allows list users, change roles, create/update/delete stations, view reports/stats. |
| DB-04 | Responsive web UI (mobile-first). | Layout adapts to mobile and desktop viewports. |

---

## 3. Non-Functional Requirements

| ID | Requirement | Measurable / Testable Condition |
|----|-------------|---------------------------------|
| NF-01 | Web application only. No mobile apps. | No iOS/Android build artifacts in repository. |
| NF-02 | Responsive design (mobile + desktop). | UI renders correctly on viewport widths ≥ 320px and ≥ 1024px. |
| NF-03 | JavaScript implementation (Node.js + Next.js). | Codebase uses `.js` files only; no `.ts` files introduced. |
| NF-04 | MongoDB Atlas with native driver only. No Mongoose. | `package.json` contains `mongodb` driver; no `mongoose` dependency. |
| NF-05 | Single repository: `/client` + `/server`. | Both `client/` and `server/` directories exist in one git repo. |
| NF-06 | No card data persisted or logged. | Database, logs, and payloads contain no card number, CVV, or expiry fields. |
| NF-07 | Booking confirms only after IPN validation. | `bookings.status` never transitions to `confirmed` without a validated IPN webhook. |
| NF-08 | SSLCommerz sandbox for MVP. | All payment calls point to sandbox endpoints; no production credentials in code. |
| NF-09 | BetterAuth for authentication (email/password + Google). | `package.json` contains `@better-auth` or `better-auth`; no custom auth implementation. |
| NF-10 | Minimal tooling: no CI pipeline, no ADR/RFC process, no PR review gates, no infra folder. | No `.github/workflows`, `docs/decisions/`, or `infra/` directory exists. |
| NF-11 | `.env` never committed; `.env.example` committed with placeholders. | `.gitignore` excludes `.env*`; `.env.example` exists with placeholder keys. |
| NF-12 | Small scale. No compliance rules beyond offloading card handling. | No GDPR cookie consent, no PCI-DSS scope beyond SSLCommerz offloading. |

---

## 4. User Roles and Permissions

### 4.1 Roles

| Role | Description |
|------|-------------|
| Passenger | Individual traveler who searches, books, pays, and views own bookings. |
| Operator | Railway service operator who manages trains, schedules, fares; views bookings for own trains. |
| Admin | Platform administrator who manages users, roles, stations, and views reports. |

### 4.2 Permissions Matrix

| Resource | Passenger | Operator | Admin |
|----------|-----------|----------|-------|
| Search trains (public) | ✅ | ✅ | ✅ |
| View seat map | ✅ | ✅ | ✅ |
| Create booking | ✅ | ❌ | ❌ |
| View own bookings | ✅ (own only) | ❌ | ❌ |
| View own profile | ✅ | ✅ | ✅ |
| Manage trains | ❌ | ✅ (own trains) | ❌ |
| Manage schedules | ❌ | ✅ (own schedules) | ❌ |
| Manage fares | ❌ | ✅ (own schedules) | ❌ |
| View operator bookings | ❌ | ✅ (own trains only) | ❌ |
| Manage users | ❌ | ❌ | ✅ |
| Assign/change roles | ❌ | ❌ | ✅ |
| Manage stations | ❌ | ❌ | ✅ |
| View reports/audit | ❌ | ❌ | ✅ |

### 4.3 Permission Enforcement

| ID | Requirement | Testable Condition |
|----|-------------|--------------------|
| PERM-01 | Express middleware checks `user.role` before allowing access to role-scoped routes. | Requests to `/operator/*` by non-operator return 403; requests to `/admin/*` by non-admin return 403. |
| PERM-02 | Operator cannot access another operator's trains or bookings. | `GET /api/operator/bookings` returns only bookings where `trainId.operatorId` matches session user. |
| PERM-03 | Passenger cannot access another passenger's bookings. | `GET /api/bookings` returns only bookings where `userId` matches session user. |

---

## 5. User Stories and Acceptance Criteria

### 5.1 Passenger Stories

| ID | User Story | Acceptance Criteria |
|----|------------|---------------------|
| US-01 | As a passenger, I can search trains by source, destination, and date so I can find available travel options. | Given valid source, destination, and date, when I submit the search, then I see a list of trains with time, fare, and seat availability. |
| US-02 | As a passenger, I can view a seat map so I can select an available seat. | Given a schedule and date, when I open the seat map, then each seat shows as `available` or `booked`. |
| US-03 | As a passenger, I can book an available seat so I can reserve travel. | Given an available seat, when I submit a booking, then a `pending` booking is created and the seat is marked `booked` only after IPN confirms payment. |
| US-04 | As a passenger, I can pay via SSLCommerz sandbox so I can confirm my booking. | Given a pending booking, when I initiate payment, then I am redirected to SSLCommerz sandbox checkout; after IPN validation, my booking status becomes `confirmed`. |
| US-05 | As a passenger, I can view my own bookings so I can track my travel. | When I open my dashboard, then I see only bookings linked to my user id. |
| US-06 | As a passenger, I can view my profile so I can verify my account details. | When I open my profile, then I see my name, email (from BetterAuth), and role. |

### 5.2 Operator Stories

| ID | User Story | Acceptance Criteria |
|----|------------|---------------------|
| US-07 | As an operator, I can create and update trains so I can manage my inventory. | When I submit valid train data (number, name, coach layout), then a train record is created; updates modify existing fields. |
| US-08 | As an operator, I can create and update schedules so I can define routes and fares. | When I submit valid schedule data (source, dest, times, running days, fare), then a schedule record is created or updated. |
| US-09 | As an operator, I can view bookings for my trains so I can monitor occupancy. | When I open my dashboard, then I see bookings linked to schedules where `trainId.operatorId` matches my user id. |

### 5.3 Admin Stories

| ID | User Story | Acceptance Criteria |
|----|------------|---------------------|
| US-10 | As an admin, I can list all users so I can oversee platform access. | When I open the admin dashboard, then I see all user records with their roles. |
| US-11 | As an admin, I can assign or change user roles so I can control access. | When I update a user's role, then the `role` field in the `users` collection changes to `passenger`, `operator`, or `admin`. |
| US-12 | As an admin, I can manage stations so I can maintain the station catalog. | When I create/update/delete a station, then the `stations` collection reflects the change (`code`, `name`, `city`). |
| US-13 | As an admin, I can view reports and dashboard stats so I can oversee the platform. | When I open admin reports, then I see booking and payment statistics. |

---

## 6. Business Requirements

| ID | Requirement | Measurable / Testable Condition |
|----|-------------|---------------------------------|
| BR-01 | The platform enables end-to-end train ticket booking without card data exposure. | Users complete booking and payment without entering card details on Railway Express; SSLCommerz handles payment. |
| BR-02 | Booking confirmation is gated on server-side payment validation. | No booking reaches `confirmed` status without a validated SSLCommerz IPN webhook. |
| BR-03 | Seat inventory is protected against double-booking. | Atomic database check ensures a seat marked `booked` cannot be booked by a second passenger. |
| BR-04 | Role-based access separates passenger, operator, and admin capabilities. | Each role can only perform actions listed in Section 4.2; cross-role access returns 403. |
| BR-05 | All monetary values use BDT currency. | `payments.amount` and `schedules.fare` are stored in BDT. |

---

## 7. Constraints and Exceptional Scenarios

### 7.1 Constraints

| ID | Constraint | Rationale |
|----|------------|-----------|
| CST-01 | Web only. No mobile apps. | Approved project boundary. |
| CST-02 | No seat locking / temporary hold. | Postponed to Later per scope decision. |
| CST-03 | No cancel or refund. | Postponed to Later per scope decision. |
| CST-04 | No Mongoose. Native MongoDB driver only. | Approved technical decision. |
| CST-05 | No CI/CD, PR gates, ADR process. | Minimal tooling per approved process. |
| CST-06 | SSLCommerz sandbox only. | Production credentials not needed for MVP. |
| CST-07 | JavaScript only. No TypeScript. | Approved language decision. |
| CST-08 | Single repository: `/client` + `/server`. | Approved repo structure. |
| CST-09 | Express runs on Vercel. | Approved deployment target. |
| CST-10 | MongoDB Atlas for database. | Approved database host. |

### 7.2 Exceptional Scenarios

| ID | Scenario | Handling |
|----|----------|----------|
| EXC-01 | Seat already booked when passenger attempts booking. | Atomic check fails; passenger receives "seat no longer available" error. |
| EXC-02 | Two passengers attempt to book the same seat simultaneously. | Atomic MongoDB `findOneAndUpdate`; second request fails with "already booked" error. |
| EXC-03 | SSLCommerz IPN is delayed. | Booking remains `pending`; admin can manually check via dashboard. |
| EXC-04 | Passenger returns from payment without IPN arriving. | Show "Payment processing" page; booking confirms only when IPN arrives. |
| EXC-05 | IPN validation fails (invalid transaction ID, amount mismatch, or failed status). | Booking marked `failed`; seats remain `available`; payment marked `failed`/`cancelled`. |
| EXC-06 | Expired session during booking flow. | Redirect to login; booking intent preserved if possible. |

---

## 8. MVB and Future Scope

### 8.1 Minimum Viable Business (MVB)

The MVB is the smallest set of features that delivers value: passengers can search, book, and pay for train tickets securely; operators can manage their inventory; admins can oversee users and stations.

### 8.2 MVP Features (In Scope)

Refer to `docs/mvp-scope.md` §1. Nine features: train search, seat map view, booking creation, SSLCommerz payment with IPN, passenger dashboard, operator dashboard, admin dashboard, authentication, responsive UI.

### 8.3 Future Scope (Postponed / Later)

| Item | Reason for Postponement |
|------|------------------------|
| Seat locking / temporary hold | Not needed for MVP; atomic check suffices. |
| Cancel & refund | Not needed for MVP. |
| Mobile apps | Web only per project boundary. |
| Production SSLCommerz | Sandbox sufficient for MVP. |
| Dynamic pricing / multi-currency | Fixed fare, BDT only for MVP. |
| Email/SMS notifications | Beyond auth scope for MVP. |
| CI/CD pipeline, PR gates, ADR process | Minimal tooling per approved process. |

---

## 9. Ambiguities and Open Questions

These items are **not** resolved in the source documents. They are flagged here instead of being assumed.

| ID | Ambiguity / Question | Impact |
|----|---------------------|--------|
| AMB-01 | Will Express run as Vercel API functions or a separate Node service on Vercel? | Affects deployment config and repo structure. |
| AMB-02 | Are there specific train number or station code formats? | Affects validation rules for `trainNumber` and `stations.code`. |
| AMB-03 | Should operator-created schedules require admin approval before appearing in search? | Affects schedule visibility logic. |
| AMB-04 | Is there a limit on how many seats a passenger can book at once? | Affects booking validation logic. |
| AMB-05 | What happens to a `pending` booking if IPN never arrives (e.g., SSLCommerz outage)? | Affects reconciliation and admin operations. |
| AMB-06 | How is the `role` field synchronized with BetterAuth user creation (webhook vs manual)? | Affects auth flow implementation. |
| AMB-07 | Refund execution mechanism for the 48-hour refund promise. | Manual vs automatic refund process needs definition for future implementation. |

---

## 10. Traceability

| SRS Section | Source Document |
|-------------|-----------------|
| Section 2 (Functional) | `docs/requirements.md`, `PLANNING_AND_ARCHITECTURE.md` §5-7 |
| Section 3 (Non-Functional) | `docs/requirements.md` §2, `AGENTS.md` Hard Rules |
| Section 4 (Roles & Permissions) | `docs/requirements.md` §3, `AGENTS.md` Roles, `PLANNING_AND_ARCHITECTURE.md` §1 |
| Section 5 (User Stories) | Derived from `docs/project-brief.md` §3 Target Users |
| Section 6 (Business Requirements) | `docs/project-brief.md` §2 Core Problems |
| Section 7 (Constraints & Exceptions) | `docs/mvp-scope.md` §2, `PLANNING_AND_ARCHITECTURE.md` §9 |
| Section 8 (MVB & Future Scope) | `docs/mvp-scope.md` §1-3 |
| Section 9 (Ambiguities) | `docs/project-brief.md` §7 Missing Information |

---

**No code written. This SRS is derived exclusively from approved project documents. Nothing is invented.**
