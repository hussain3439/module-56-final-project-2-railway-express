# Railway Express — User Journeys

**Source:** `docs/project-brief.md`, `docs/requirements.md`, `docs/mvp-scope.md`, `docs/requirements/srs.md`, `PLANNING_AND_ARCHITECTURE.md`, `AGENTS.md`  
**Status:** Planning only. Zero code written. Zero dependencies installed.  
**Constraint:** No UI design or implementation. Diagrams are simple navigation flows only.

---

## 1. Shared Authentication Journey

Applies to all roles.

### Main Actions
- Register with email/password
- Register with Google
- Sign in with email/password
- Sign in with Google
- Sign out

### Step-by-Step Navigation (Happy Path)

1. User lands on `/auth/login` or `/auth/register`.
2. User selects email/password or Google option.
3. BetterAuth validates credentials or completes Google OAuth callback.
4. System creates/links user record and assigns `role` (stored in `users` collection).
5. User receives a session (JWT or cookie).
6. User is redirected to role-based dashboard:
   - Passenger → `/dashboard/passenger`
   - Operator → `/dashboard/operator`
   - Admin → `/dashboard/admin`

### Failure Flow

1. Invalid email/password → error message on `/auth/login` or `/auth/register`.
2. Google OAuth cancelled or failed → user returns to `/auth/login` with error.
3. Unauthenticated access to protected route → redirect to `/auth/login`.

### Mermaid Diagram

```mermaid
flowchart TD
    A[User opens /auth/login or /auth/register] --> B{Email/Password or Google?}
    B -->|Email/Password| C[Submit credentials]
    B -->|Google| D[Redirect to Google OAuth]
    C --> E{Valid credentials?}
    E -->|No| F[Show error; stay on page]
    E -->|Yes| G[BetterAuth creates session]
    D --> H[Google callback returns]
    H --> I{Google auth success?}
    I -->|No| F
    I -->|Yes| G
    G --> J{User role?}
    J -->|Passenger| K[/dashboard/passenger]
    J -->|Operator| L[/dashboard/operator]
    J -->|Admin| M[/dashboard/admin]
    F --> B
```

---

## 2. Passenger Journey

### Main Actions
- Search trains by source, destination, date
- View seat map for a schedule and date
- Book available seats
- Initiate payment via SSLCommerz sandbox
- View own bookings
- View own profile

### Step-by-Step Navigation (Happy Path)

1. Passenger lands on `/` (home/search).
2. Passenger enters source station, destination station, and travel date.
3. System returns matching trains with time, fare, and seat availability.
4. Passenger selects a train → navigates to `/trains/[id]`.
5. System loads seat map for the schedule and travel date (`/trains/[id]` shows available/booked seats).
6. Passenger selects available seat(s).
7. System performs atomic seat check:
   - If seat is `available` → booking created with status `pending`.
   - If seat is already `booked` → error "seat no longer available".
8. Passenger is redirected to payment initiation (`POST /api/payment/initiate`).
9. System saves `payments` record (`status="initiated"`) and redirects to SSLCommerz sandbox checkout.
10. Passenger completes payment on SSLCommerz sandbox.
11. SSLCommerz sends IPN webhook to `/api/payment/ipn`.
12. Server validates IPN:
    - Success → booking `status="confirmed"`, seats `status="booked"`.
    - Fail/cancel → booking `status="failed"`, seats remain `available`.
13. Passenger views confirmation on `/dashboard/passenger`.

### Success Flow

Search → Select train → View seat map → Select seat → Create pending booking → Initiate payment → SSLCommerz checkout → IPN validation → Booking confirmed → View in dashboard.

### Failure Flow

| Scenario | Handling |
|----------|----------|
| Seat already booked | Atomic check fails; error shown on seat map |
| IPN delayed | Booking stays `pending`; passenger sees "Payment processing" |
| IPN validation fails | Booking marked `failed`; seats remain `available` |
| Payment cancelled by user | Booking marked `failed`; seats remain `available` |
| Ticket unavailable after payment (someone else booked first) | Booking marked `failed`; passenger sees message: "Your money will be refunded in 48 hours." |

### Mermaid Diagram

```mermaid
flowchart TD
    A[/ - Home & Search] --> B[Enter source, destination, date]
    B --> C[View matching trains]
    C --> D[Select train → /trains/[id]]
    D --> E[View seat map: available / booked]
    E --> F[Select available seat]
    F --> G{Atomic seat check}
    G -->|Seat available| H[Create booking: status pending]
    G -->|Seat already booked| I[Error: seat no longer available]
    I --> E
    H --> J[Initiate SSLCommerz payment]
    J --> K[Redirect to SSLCommerz sandbox]
    K --> L[Passenger pays or cancels]
    L --> M[SSLCommerz IPN webhook → /api/payment/ipn]
    M --> N{IPN valid & success?}
    N -->|Yes| O[Booking confirmed; seats booked]
    N -->|No| P{Seat still available?}
    P -->|Yes| R[Booking failed; seats available]
    P -->|No| S[Booking failed; show "Your money will be refunded in 48 hours."]
    R --> Q[/dashboard/passenger - view booking]
    S --> Q
```

---

## 3. Operator Journey

### Main Actions
- Create and update trains (including coach/seat layout)
- Create and update schedules (source, destination, times, running days, fare)
- View bookings for own trains

### Step-by-Step Navigation (Happy Path)

1. Operator signs in → redirected to `/dashboard/operator`.
2. Operator navigates to train management.
3. Operator creates a train:
   - Enters train number, name, coach layout (coach ID, type, seat numbers).
   - System saves train record.
4. Operator navigates to schedule management.
5. Operator creates a schedule:
   - Selects train, source station, destination station, departure/arrival times, running days, fare.
   - System saves schedule record.
6. Operator views bookings:
   - System lists bookings linked to schedules where `trainId.operatorId` matches the operator.

### Success Flow

Login → `/dashboard/operator` → Create train → Create schedule → View own bookings.

### Failure Flow

| Scenario | Handling |
|----------|----------|
| Invalid train number (duplicate) | Error on train creation form |
| Invalid schedule data | Error on schedule form |
| Access to another operator's trains | 403 Forbidden |

### Mermaid Diagram

```mermaid
flowchart TD
    A[/dashboard/operator] --> B[Manage Trains]
    B --> C[Create/Update train + coach layout]
    C --> D[Manage Schedules]
    D --> E[Create/Update schedule: route, times, fare]
    E --> F[View Bookings for own trains]
    F --> G[List bookings where train operator = current user]
```

---

## 4. Admin Journey

### Main Actions
- List all users
- Assign/change user roles
- Create, update, delete stations
- View reports and dashboard stats

### Step-by-Step Navigation (Happy Path)

1. Admin signs in → redirected to `/dashboard/admin`.
2. Admin navigates to user management:
   - Views list of all users with roles.
   - Selects a user → changes role (`passenger`, `operator`, `admin`).
3. Admin navigates to station management:
   - Creates station (code, name, city).
   - Updates or deletes existing station.
4. Admin navigates to reports:
   - Views booking and payment statistics.

### Success Flow

Login → `/dashboard/admin` → Manage users → Manage stations → View reports.

### Failure Flow

| Scenario | Handling |
|----------|----------|
| Invalid role value | Error; role must be `passenger`, `operator`, or `admin` |
| Duplicate station code | Error on station creation |
| Access to admin routes by non-admin | 403 Forbidden |

### Mermaid Diagram

```mermaid
flowchart TD
    A[/dashboard/admin] --> B[Manage Users]
    B --> C[List all users + roles]
    C --> D[Change user role]
    D --> E[Manage Stations]
    E --> F[Create/Update/Delete station]
    F --> G[View Reports & Stats]
    G --> H[Booking/payment statistics]
```

---

## 5. Required Application Pages

Refer to `docs/page-list.md` for the complete page inventory.
