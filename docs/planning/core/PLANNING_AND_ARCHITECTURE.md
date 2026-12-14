# Railway Express — Architecture & Planning Document

**Status:** Planning only. Zero code written. Zero dependencies installed.  
**Roles:** Passenger, Operator, Admin  
**MVP Scope:** Search trains, seat selection, booking, payment (SSLCommerz), User dashboard, Admin dashboard  
**Deployment:** Express on Vercel, MongoDB Atlas  
**Repo:** Single repository, `/client` (Next.js) + `/server` (Express)  
**Database:** MongoDB Atlas with native driver (NO Mongoose)  
**Auth:** BetterAuth (email/password + Google) — BetterAuth manages users; we add `role` field  
**Language:** JavaScript (confirmed)  
**Postponed (Later):** Seat locking, cancel & refund

---

## 1. Domain & Requirements (MVP)

### Actors / Roles

| Role | Can do | Cannot do |
|------|--------|-----------|
| **Passenger** | Search trains, view seats, book a ticket, pay, view own bookings, update profile | Manage trains, schedules, fares, stations, or other users' bookings; cancel or refund bookings |
| **Operator** | Manage trains, coaches, seat layouts, schedules/routes, fares; view all bookings for own trains | Manage stations, manage system users, handle refunds |
| **Admin** | Manage users (passengers/operators), role assignment, manage stations, platform configuration, view reports/audit | — |

### MVP Features (In Scope)

1. **Train Search** — Search by source, destination, date. List available trains with time, fare, seat availability.
2. **Seat Selection (read-only view)** — View coach/seat map for a train-schedule. See which seats are available vs booked.
3. **Booking** — Create booking with passenger details. Status: `pending` → `confirmed` (after payment) or `failed`. Atomic check at booking time: a seat that is already `booked` cannot be booked again.
4. **Payment** — SSLCommerz sandbox. Initiate → redirect → IPN webhook → validate → confirm booking. Never store card data.
5. **User Dashboard** — Passenger: view bookings, profile, upcoming travel. Operator: manage trains/schedules/fares.
6. **Admin Dashboard** — User management, role assignment, station management, reports, system oversight.

### Out of Scope (MVP)

- Seat locking / temporary hold (postponed to Later)
- Cancel & refund — user-initiated (postponed to Later)
- Refund message for ticket unavailability (in scope for MVP): if ticket becomes unavailable after payment initiation, UI shows "Your money will be refunded in 48 hours." Automatic refund execution is future work.
- Mobile apps (web only)
- Mongoose (native MongoDB driver only)
- CI/CD pipeline, PR review gates, ADR/RFC process
- Partial payments, dynamic pricing (beyond fixed fare)
- Multi-currency, international payments
- Email/SMS notifications (beyond auth)
- Production SSLCommerz (sandbox only for MVP)

---

## 2. System Architecture

### High-Level Diagram (text)

```
Browser (Next.js /client)
      │ HTTPS
      ▼
Vercel (frontend + Express API)
      │
      ▼
MongoDB Atlas (native driver)
      │
      ▼
SSLCommerz Sandbox (payment gateway)
      ▲
IPN Webhook (Express /server receives server-to-server callback)
```

### Repo Layout (Single Repo — Confirmed)

```
railway-express/
├── client/                 # Next.js frontend (App Router)
│   ├── app/
│   │   ├── (public)/       # Search, train detail, login, register
│   │   ├── (auth)/         # BetterAuth callbacks
│   │   ├── (passenger)/    # Dashboard, my bookings, profile
│   │   ├── (operator)/     # Train/schedule/fare management
│   │   └── (admin)/        # User management, station management, reports
│   ├── components/         # shadcn UI + custom
│   ├── lib/                # utils, API client, auth client
│   └── package.json
├── server/                 # Express backend (runs on Vercel)
│   ├── src/
│   │   ├── config/         # env, MongoDB Atlas connection (native driver)
│   │   ├── controllers/
│   │   ├── routes/         # passenger, operator, admin, auth, payment
│   │   ├── middleware/     # auth guard (role-based), error handler
│   │   ├── services/       # sslcommerz service, booking service
│   │   └── db/             # MongoDB Atlas collections (native driver)
│   ├── package.json
│   └── .env
├── .gitignore
├── .env.example
├── README.md
├── AGENTS.md
└── package.json            # root convenience scripts (optional)
```

### Communication

- **Development:** Client on `localhost:3000`, Express server on `localhost:5000`. CORS enabled on Express for client origin.
- **Production:** Both deployed to Vercel. Client calls server via relative or absolute API base URL from env.
- **Auth:** BetterAuth runs in `/server`. Session cookie shared or JWT passed in Authorization header.

---

## 3. Data Model (MongoDB Native Driver)

Collections (documents, not Mongoose schemas):

### users (extended by us on top of BetterAuth)
BetterAuth manages its own user table/collection (email, password hash, Google ID, session). We extend with a `role` field:

```js
{
  _id: ObjectId,              // references BetterAuth user id
  role: "passenger" | "operator" | "admin",
  createdAt: Date,
  updatedAt: Date
}
```

**Rule:** We do NOT store `passwordHash`, `email`, or `name` in our `users` collection. BetterAuth owns those. We only store `role` linked to the BetterAuth user id.

### stations
```js
{
  _id: ObjectId,
  code: string (unique, e.g. "DHAKA"),
  name: string,
  city: string,
  createdAt: Date
}
```

### trains
```js
{
  _id: ObjectId,
  trainNumber: string (unique),
  name: string,
  operatorId: ObjectId (ref users),
  coachLayout: [   // array of coaches
    {
      coachId: string,
      type: "AC" | "Non-AC" | "Shovon",
      seats: [ { seatNo: string, type: "window" | "aisle" | "middle" } ]
    }
  ],
  createdAt: Date
}
```

### schedules
```js
{
  _id: ObjectId,
  trainId: ObjectId (ref trains),
  sourceStationId: ObjectId (ref stations),
  destStationId: ObjectId (ref stations),
  departureTime: string,  // HH:mm
  arrivalTime: string,
  runningDays: string[],  // e.g. ["Mon","Wed","Fri"]
  fare: number,
  isActive: boolean,
  createdAt: Date
}
```

### seats (inventory per schedule-run — no lock in MVP)
```js
{
  _id: ObjectId,
  scheduleId: ObjectId,
  travelDate: Date,  // YYYY-MM-DD
  coachId: string,
  seatNo: string,
  status: "available" | "booked",   // "locked" removed in MVP
  bookedBy: ObjectId (nullable, userId),
  createdAt: Date
}
```

### bookings
```js
{
  _id: ObjectId,
  pnr: string (unique),
  userId: ObjectId (ref users),
  scheduleId: ObjectId,
  travelDate: Date,
  passengerName: string,
  passengerPhone: string,
  seats: [ { coachId, seatNo } ],
  fare: number,
  status: "pending" | "confirmed" | "failed",   // "cancelled" removed in MVP
  paymentId: string (nullable, SSLCommerz transaction ID),
  paidAt: Date (nullable),
  createdAt: Date,
  updatedAt: Date
}
```

### payments
```js
{
  _id: ObjectId,
  bookingId: ObjectId,
  sslcommerzTransactionId: string,
  amount: number,
  currency: "BDT",
  status: "initiated" | "success" | "failed" | "cancelled",
  ipnReceived: boolean,
  ipnPayload: object (raw SSLCommerz webhook),
  createdAt: Date,
  updatedAt: Date
}
```

### indexes (to create via native driver)
- `users._id` unique (references BetterAuth user)
- `stations.code` unique
- `trains.trainNumber` unique
- `bookings.pnr` unique
- `bookings.userId` + `status`
- `seats.scheduleId` + `travelDate` + `coachId` + `seatNo` unique

---

## 4. Auth Flow (BetterAuth)

- **Provider:** BetterAuth installed in `/server`
- **Methods:** Email/password + Google social login
- **Session:** JWT or session cookie (BetterAuth default)
- **User collection:** BetterAuth owns `email`, `passwordHash`, `googleId`, sessions. We store only `role` linked to BetterAuth user id.
- **Role-based access middleware:** Express middleware checks `user.role`:
  - `/passenger/*` → role `passenger`
  - `/operator/*` → role `operator`
  - `/admin/*` → role `admin`
- **Protected routes:** All booking, dashboard, and management routes require valid session.
- **Public routes:** Search, train detail, login, register.

---

## 5. Booking Flow (No Seat Lock in MVP)

1. Passenger selects train + schedule + travel date.
2. System loads `seats` collection for that `scheduleId` + `travelDate`.
3. Frontend renders seat map (available / booked).
4. Passenger selects seat(s) → server attempts booking:
   - Atomic check: `findOneAndUpdate` on `seats` where `status = "available"` and `_id = selected seat`.
   - If seat is already `booked` → reject selection ("seat no longer available").
5. Booking created with `status = "pending"`, linked to selected seats.
6. Passenger redirected to payment (SSLCommerz).
7. **IPN (server-to-server):** SSLCommerz sends POST to `/server/api/payment/ipn`.
   - Server validates transaction ID + amount + status against SSLCommerz validation API.
   - If valid and success → `bookings.status = "confirmed"`, `payments.status = "success"`, `seats.status = "booked"`, `seats.bookedBy = userId`.
   - If fail/cancel → `bookings.status = "failed"`, seats remain `available`.
8. **Booking confirms ONLY after IPN validation.** Client-side return URL alone never confirms a booking.

---

## 6. Payment Flow (SSLCommerz Sandbox)

1. Booking `pending` → server calls SSLCommerz initiation API.
2. SSLCommerz returns session URL + `tran_id`.
3. Server saves `payments` record: `status = "initiated"`, `sslcommerzTransactionId`.
4. Passenger redirected to SSLCommerz checkout.
5. Passenger pays (sandbox test card) or cancels.
6. SSLCommerz redirects passenger back to success/fail URL (client-side only — **not trusted**).
7. **IPN (server-to-server):** SSLCommerz sends POST to `/server/api/payment/ipn`.
   - Server validates transaction ID + amount + status against SSLCommerz validation API.
   - If valid and success → update `bookings.status = "confirmed"`, `payments.status = "success"`, `seats.status = "booked"`.
   - If fail/cancel → `bookings.status = "failed"`, seats remain available.
8. **Never store card data.** Only SSLCommerz transaction ID and result.

---

## 7. API Design (Express, /server)

### Auth (BetterAuth handles internally)
- `POST /auth/signup`, `POST /auth/signin`, `GET /auth/callback/google`, `POST /auth/signout`

### Public
- `GET /api/stations` — list stations
- `GET /api/trains/search?source=&dest=&date=` — search trains
- `GET /api/trains/:id/seats?date=` — seat map for schedule

### Passenger (requires auth: role=passenger)
- `POST /api/bookings` — create pending booking + atomic seat check
- `GET /api/bookings` — my bookings
- `GET /api/bookings/:id` — booking detail
- `POST /api/payment/initiate` — start SSLCommerz
- `POST /api/payment/ipn` — SSLCommerz webhook (no auth, validate by signature/IP)
- `GET /api/user/profile` — profile

### Operator (requires auth: role=operator)
- `POST /api/operator/trains` — create train
- `PUT /api/operator/trains/:id` — update train
- `POST /api/operator/schedules` — create schedule
- `PUT /api/operator/schedules/:id` — update schedule/fare
- `GET /api/operator/bookings` — all bookings for operator's trains

### Admin (requires auth: role=admin)
- `GET /api/admin/users` — list users
- `PUT /api/admin/users/:id/role` — change role
- `POST /api/admin/stations` — create station
- `PUT /api/admin/stations/:id` — update station
- `DELETE /api/admin/stations/:id` — delete station
- `GET /api/admin/reports` — booking/payment reports
- `GET /api/admin/dashboard` — stats

---

## 8. Frontend Architecture (/client)

- **Framework:** Next.js App Router
- **Styling:** Tailwind CSS + shadcn UI
- **Layout:** Responsive (mobile-first). Sidebar for dashboards, navbar with auth.
- **Pages:**
  - `/` — Home + train search
  - `/trains/[id]` — Train detail + seat map (available/booked only, no lock)
  - `/auth/login`, `/auth/register` — BetterAuth pages
  - `/dashboard/passenger` — My bookings, profile
  - `/dashboard/operator` — Train/schedule/fare management
  - `/dashboard/admin` — User management, station management, reports
- **State:** React hooks + server actions or fetch to Express API. No heavy global state needed for MVP.
- **Form validation:** Client-side (plain JS) + server-side validation (Express). No Zod.

---

## 9. Edge Cases & Error Handling

| Scenario | Handling |
|----------|----------|
| Seat already booked when passenger selects | Atomic check fails; passenger gets "seat no longer available" |
| Two passengers attempt same seat simultaneously | Atomic MongoDB update; second gets "already booked" error |
| SSLCommerz IPN delayed | Booking stays `pending`; admin can manual-check |
| Passenger returns from payment without IPN | Show "Payment processing" page; confirm on IPN |
| IPN fails validation | Booking marked `failed`; seats remain available |
| Expired session during booking | Redirect to login; preserve intent if possible |
| Payment race: another user pays first for same seat | Atomic seat check prevents double-booking at selection. If payment was initiated and seat becomes unavailable, passenger sees message: "Your money will be refunded in 48 hours." Refund execution is future work — no automatic refund in MVP. |

---

## 10. Deployment Options

| Component | Decision |
|-----------|----------|
| Express server | **Vercel** (confirmed D-05) |
| Frontend (Next.js) | Vercel |
| Database | **MongoDB Atlas** (confirmed D-06), native driver |
| Payments | SSLCommerz sandbox |

---

## 11. Immediate Next Steps (After Your Approval)

1. All decisions D-01 through D-07 confirmed ✅
2. Create `.gitignore`, `.env.example`, `README.md`
3. Create empty folder structure (`/client`, `/server`, `docs/`)
4. **Then** — you say "start coding" — and we begin implementation

**Nothing is coded yet. Review this plan. Ask for changes. Approve when ready.**
