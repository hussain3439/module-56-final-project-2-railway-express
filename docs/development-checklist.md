# Railway Express — Development Checklist

**Source:** `docs/project-brief.md`, `docs/requirements.md`, `docs/mvp-scope.md`, `docs/requirements/srs.md`, `docs/database-design.md`, `docs/database-indexes.md`, `docs/architecture.md`, `docs/user-journey.md`, `docs/api-documentation.md`, `docs/acceptance/`, `docs/roadmap.md`, `docs/milestones.md`, `PLANNING_AND_ARCHITECTURE.md`, `AGENTS.md`  
**Status:** Planning only. Zero code written. Zero dependencies installed.  
**Constraint:** Checklist only. No application code implementation.  
**MVP Prioritized:** Yes

Use this checklist to track progress through each milestone. Check items off only when the task is complete and verified against acceptance criteria.

---

## Pre-Start (Planning)

- [ ] `docs/api-documentation.md` — 23 endpoints documented
- [ ] `docs/acceptance/` — All AC-* criteria written (12 files)
- [ ] `docs/roadmap.md` — 6 phases defined
- [ ] `docs/milestones.md` — 8 milestones defined
- [ ] Planning reviewed and approved
- [ ] User says "start coding"

---

## Milestone 1 — Project Foundation & Infrastructure

### Repository Setup
- [ ] Root `package.json` created
- [ ] `.gitignore` created (excludes `.env*`, `node_modules`, etc.)
- [ ] `.env.example` created with placeholder keys
- [ ] `README.md` created
- [ ] `/client` folder created (Next.js App Router)
- [ ] `/server` folder created (Express on Vercel)

### Environment & Database
- [ ] `.env.example` has MongoDB Atlas URI placeholder
- [ ] `.env.example` has BetterAuth secrets placeholder
- [ ] `.env.example` has SSLCommerz sandbox keys placeholder
- [ ] `.env` is gitignored and never committed
- [ ] MongoDB Atlas connection via native driver (no Mongoose)
- [ ] BetterAuth installed and configured (email/password + Google)

### Collections & Indexes
- [ ] `users` collection created (`_id`, `role`, `createdAt`, `updatedAt`)
- [ ] `stations` collection created (`_id`, `code`, `name`, `city`, `createdAt`)
- [ ] `trains` collection created (`_id`, `trainNumber`, `name`, `operatorId`, `coachLayout`, `createdAt`)
- [ ] `schedules` collection created (`_id`, `trainId`, `sourceStationId`, `destStationId`, `departureTime`, `arrivalTime`, `runningDays`, `fare`, `isActive`, `createdAt`)
- [ ] `seats` collection created (`_id`, `scheduleId`, `travelDate`, `coachId`, `seatNo`, `status`, `bookedBy`, `createdAt`)
- [ ] `bookings` collection created (`_id`, `pnr`, `userId`, `scheduleId`, `travelDate`, `passengerName`, `passengerPhone`, `seats`, `fare`, `status`, `paymentId`, `paidAt`, `createdAt`, `updatedAt`)
- [ ] `payments` collection created (`_id`, `bookingId`, `sslcommerzTransactionId`, `amount`, `currency`, `status`, `ipnReceived`, `ipnPayload`, `createdAt`, `updatedAt`)

### Unique Indexes
- [ ] `users._id` unique (implicit)
- [ ] `stations.code` unique
- [ ] `trains.trainNumber` unique
- [ ] `bookings.pnr` unique
- [ ] `payments.bookingId` unique
- [ ] `payments.sslcommerzTransactionId` unique
- [ ] `seats.scheduleId + travelDate + coachId + seatNo` unique compound

### CORS
- [ ] CORS configured for client origin (`localhost:3000` dev)

---

## Milestone 2 — Backend APIs: Auth, Public & Passenger Booking

### Auth (BetterAuth)
- [ ] `POST /auth/signup` — returns 201, creates BetterAuth user + role record
- [ ] `POST /auth/signin` — returns 200 with session + role
- [ ] `GET /auth/callback/google` — OAuth redirect handled
- [ ] `POST /auth/signout` — invalidates session, returns 200
- [ ] Standard error response shape implemented

### Public
- [ ] `GET /api/stations` — returns station list, no auth required
- [ ] `GET /api/trains/search` — validates source/dest/date, returns trains with seat availability
- [ ] `GET /api/trains/:id/seats` — returns seat map with available/booked status

### Passenger
- [ ] Role middleware checks `user.role` on protected routes
- [ ] `POST /api/bookings` — atomic seat check, creates pending booking with unique PNR
- [ ] `GET /api/bookings` — returns only authenticated passenger's bookings (PERM-03)
- [ ] `GET /api/bookings/:id` — returns booking detail, 403 if not owner
- [ ] `POST /api/payment/initiate` — creates payments record, returns session URL
- [ ] `GET /api/user/profile` — returns role, email, name from BetterAuth

---

## Milestone 3 — Backend APIs: Operator, Admin & Payment IPN

### Operator
- [ ] `POST /api/operator/trains` — creates train with operatorId = authenticated user
- [ ] `PUT /api/operator/trains/:id` — updates own train only, 403 otherwise
- [ ] `POST /api/operator/schedules` — creates schedule linked to operator's train
- [ ] `PUT /api/operator/schedules/:id` — updates own schedule only
- [ ] `GET /api/operator/bookings` — returns only own trains' bookings (PERM-02)

### Admin
- [ ] `GET /api/admin/users` — lists all users with roles
- [ ] `PUT /api/admin/users/:id/role` — changes role to passenger/operator/admin
- [ ] `POST /api/admin/stations` — creates station with unique code
- [ ] `PUT /api/admin/stations/:id` — updates station
- [ ] `DELETE /api/admin/stations/:id` — deletes station (400 if has schedules)
- [ ] `GET /api/admin/reports` — returns booking/payment statistics in BDT
- [ ] `GET /api/admin/dashboard` — returns platform statistics

### Payment IPN
- [ ] `POST /api/payment/ipn` — validates IPN against SSLCommerz validation API
- [ ] Valid success: booking `confirmed`, seats `booked`, `bookedBy` set
- [ ] Fail/cancel: booking `failed`, seats remain `available`
- [ ] HTTP 200 always returned to SSLCommerz for acknowledgment
- [ ] No card data stored anywhere

---

## Milestone 4 — Frontend: Public Pages & Passenger Dashboard

### Public Pages
- [ ] `/` — Home & train search (source, dest, date form)
- [ ] `/trains/[id]` — Train detail & seat map (available/booked)
- [ ] `/auth/login` — Login page (BetterAuth)
- [ ] `/auth/register` — Register page (BetterAuth)
- [ ] `/auth/callback/google` — Google OAuth callback
- [ ] `/auth/signout` — Sign out page

### Passenger Dashboard
- [ ] `/dashboard/passenger` — Passenger dashboard
- [ ] `/dashboard/passenger/bookings` — My bookings list
- [ ] `/dashboard/passenger/bookings/[id]` — Booking detail
- [ ] `/dashboard/passenger/profile` — Profile page

### Payment UI
- [ ] Payment redirect to SSLCommerz sandbox URL
- [ ] "Payment processing" page while awaiting IPN
- [ ] No card data fields on any page
- [ ] Responsive on mobile (≥320px) and desktop (≥1024px)

---

## Milestone 5 — Frontend: Operator & Admin Dashboards

### Operator Dashboard
- [ ] `/dashboard/operator` — Operator dashboard
- [ ] `/dashboard/operator/trains` — Train management
- [ ] `/dashboard/operator/trains/[id]` — Train detail
- [ ] `/dashboard/operator/schedules` — Schedule management
- [ ] `/dashboard/operator/schedules/[id]` — Schedule detail
- [ ] `/dashboard/operator/bookings` — Operator bookings (own trains only)

### Admin Dashboard
- [ ] `/dashboard/admin` — Admin dashboard
- [ ] `/dashboard/admin/users` — User management
- [ ] `/dashboard/admin/users/[id]` — User detail (role change)
- [ ] `/dashboard/admin/stations` — Station management
- [ ] `/dashboard/admin/stations/[id]` — Station detail
- [ ] `/dashboard/admin/reports` — Reports page

### Role-Based Access
- [ ] Role-based redirects after login
- [ ] 403 handling for unauthorized role access
- [ ] Responsive on mobile (≥320px) and desktop (≥1024px)

---

## Milestone 6 — Payment Integration & IPN

### Backend Payment
- [ ] SSLCommerz initiation service calls sandbox API
- [ ] `payments` record saved (`status="initiated"`) before redirect
- [ ] IPN webhook receives SSLCommerz callback
- [ ] IPN validates transaction ID, amount, status
- [ ] Valid success IPN → booking `confirmed`, seats `booked`
- [ ] Fail/cancel IPN → booking `failed`, seats remain `available`

### Frontend Payment
- [ ] Client redirected to SSLCommerz sandbox checkout
- [ ] "Payment processing" page shown while awaiting IPN
- [ ] 48-hour refund message shown when seat unavailable
- [ ] Client-side return URL not trusted for booking confirmation

### Security
- [ ] No card number, CVV, or expiry stored or logged

---

## Milestone 7 — Testing & QA

### Unit Tests
- [ ] All 23 API endpoints tested individually
- [ ] Validation logic tested (400 errors)
- [ ] Error responses tested (401, 403, 404, 409, 500)

### Integration Tests
- [ ] Full flow: search → seat map → booking → payment → IPN
- [ ] Full flow: operator creates train → schedule → views bookings
- [ ] Full flow: admin manages users → stations → reports

### Role-Based Access Tests
- [ ] 403 for cross-role access (passenger → operator/admin routes)
- [ ] 403 for operator → admin routes
- [ ] PERM-02: operator sees only own trains' bookings
- [ ] PERM-03: passenger sees only own bookings

### Concurrency Tests
- [ ] Simultaneous seat booking — no double-booking
- [ ] Atomic `findOneAndUpdate` verified

### Payment Flow Tests
- [ ] IPN success → booking `confirmed`
- [ ] IPN fail/cancel → booking `failed`, seats available
- [ ] IPN delayed → booking remains `pending`
- [ ] Client-side redirect does not confirm booking

### Responsive UI Tests
- [ ] Mobile (≥320px) layout verified
- [ ] Desktop (≥1024px) layout verified

### Acceptance Criteria Sign-off
- [ ] All AC-* criteria in `docs/acceptance/` validated
- [ ] Bug fixes from testing applied

---

## Milestone 8 — Deployment & Release

### Vercel Setup
- [ ] Vercel project created for client
- [ ] Vercel project created for server
- [ ] Production `.env` configured (never committed)

### Deployment
- [ ] `/server` deployed to Vercel
- [ ] `/client` deployed to Vercel
- [ ] CORS configured for production client URL

### Smoke Test
- [ ] Production search works
- [ ] Production booking works
- [ ] Production payment (sandbox) works
- [ ] Production IPN works

### Release
- [ ] MVP publicly accessible
- [ ] Post-release monitoring planned (booking confirmation failures, IPN delays)

---

## Hard Rules (Never Violate)

- [ ] No Mongoose — native MongoDB driver only
- [ ] No card data stored — never log or persist card numbers, CVV, expiry
- [ ] Booking confirms only after IPN validation — never on client-side redirect
- [ ] SSLCommerz sandbox first — no production credentials
- [ ] BetterAuth owns credentials — `users` collection stores only `role`
- [ ] Atomic seat check at booking time — no seat locking in MVP
- [ ] Web only, responsive — no mobile apps
- [ ] Minimal tooling — no CI/CD, no PR gates, no ADR/RFC, no infra folder
- [ ] `.env` never committed — `.env.example` with placeholders only

---

**No code written. This checklist is derived exclusively from approved project documents. Nothing is invented.**
