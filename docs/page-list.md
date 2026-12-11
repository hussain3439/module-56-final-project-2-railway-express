# Railway Express — Required Application Pages

**Source:** `docs/project-brief.md`, `docs/requirements.md`, `docs/mvp-scope.md`, `docs/requirements/srs.md`, `PLANNING_AND_ARCHITECTURE.md`, `AGENTS.md`, `docs/user-journey.md`  
**Status:** Planning only. Zero code written. Zero dependencies installed.  
**Constraint:** Page inventory only. No UI design or implementation.

---

## 1. Public Pages (No Authentication Required)

| Page | Path | Purpose |
|------|------|---------|
| Home & Train Search | `/` | Search trains by source, destination, date; view matching trains |
| Train Detail & Seat Map | `/trains/[id]` | View train details and seat availability (available/booked) for a travel date |
| Login | `/auth/login` | Email/password or Google sign-in |
| Register | `/auth/register` | Email/password or Google registration |

---

## 2. Authentication Pages (BetterAuth Callbacks)

| Page | Path | Purpose |
|------|------|---------|
| Google Callback | `/auth/callback/google` | BetterAuth handles Google OAuth callback internally |
| Sign Out | `/auth/signout` | BetterAuth handles sign out internally |

---

## 3. Passenger Pages (Role: passenger)

| Page | Path | Purpose |
|------|------|---------|
| Passenger Dashboard | `/dashboard/passenger` | View own bookings and profile |
| My Bookings | `/dashboard/passenger/bookings` | List bookings linked to current user |
| Booking Detail | `/dashboard/passenger/bookings/[id]` | View single booking status and details |
| Profile | `/dashboard/passenger/profile` | View own profile (name, email, role) |

---

## 4. Operator Pages (Role: operator)

| Page | Path | Purpose |
|------|------|---------|
| Operator Dashboard | `/dashboard/operator` | Overview of own trains, schedules, and bookings |
| Train Management | `/dashboard/operator/trains` | Create and update trains + coach/seat layout |
| Train Detail | `/dashboard/operator/trains/[id]` | Edit a specific train |
| Schedule Management | `/dashboard/operator/schedules` | Create and update schedules (route, times, fare) |
| Schedule Detail | `/dashboard/operator/schedules/[id]` | Edit a specific schedule |
| Operator Bookings | `/dashboard/operator/bookings` | View bookings for trains operated by current user |

---

## 5. Admin Pages (Role: admin)

| Page | Path | Purpose |
|------|------|---------|
| Admin Dashboard | `/dashboard/admin` | Overview of users, stations, and reports |
| User Management | `/dashboard/admin/users` | List all users; assign/change roles |
| User Detail | `/dashboard/admin/users/[id]` | Edit a specific user's role |
| Station Management | `/dashboard/admin/stations` | Create, update, delete stations |
| Station Detail | `/dashboard/admin/stations/[id]` | Edit or delete a specific station |
| Reports | `/dashboard/admin/reports` | View booking and payment statistics |

---

## 6. Page Inventory Summary

| Category | Count | Pages |
|----------|-------|-------|
| Public | 4 | `/`, `/trains/[id]`, `/auth/login`, `/auth/register` |
| Auth callbacks | 2 | `/auth/callback/google`, `/auth/signout` |
| Passenger | 4 | `/dashboard/passenger`, `/dashboard/passenger/bookings`, `/dashboard/passenger/bookings/[id]`, `/dashboard/passenger/profile` |
| Operator | 6 | `/dashboard/operator`, `/dashboard/operator/trains`, `/dashboard/operator/trains/[id]`, `/dashboard/operator/schedules`, `/dashboard/operator/schedules/[id]`, `/dashboard/operator/bookings` |
| Admin | 6 | `/dashboard/admin`, `/dashboard/admin/users`, `/dashboard/admin/users/[id]`, `/dashboard/admin/stations`, `/dashboard/admin/stations/[id]`, `/dashboard/admin/reports` |
| **Total** | **22** | |

---

## 7. Notes

- All dashboard pages require a valid session and the correct `role`.
- Cross-role access returns 403 Forbidden.
- No mobile app pages (web only per project boundary).
- No cancel/refund pages (postponed to Later).
- No seat-lock confirmation pages (postponed to Later).
