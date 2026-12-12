# Authentication — Acceptance Criteria

**Approved feature:** Authentication — email/password + Google via BetterAuth (MVP scope item 8; SRS AUTH-01…06).

---

## AC-AUTH-01 — Register with email and password

**Preconditions:**
- BetterAuth is configured and reachable.
- No existing user with the same email in BetterAuth.

**Given-When-Then:**
- **Given** the user is on the registration page with a valid, unused email and a password of at least 6 characters.
- **When** the user submits the registration form.
- **Then** BetterAuth creates a user record, the `users` collection gains a document with `_id` (linked to BetterAuth user id) and `role`, and the user receives a session (JWT or cookie).

**Expected behavior:**
- Successful registration returns HTTP 201 with `{ success: true, user: { id, email } }`.
- The `users` collection stores only `_id`, `role`, `createdAt`, `updatedAt` — no `passwordHash`, `email`, or `name`.

**Success conditions:**
- User record created in `users` collection with correct role.
- Session issued and returned to client.

**Failure and edge cases:**
- Email already exists → HTTP 400 with validation error.
- Invalid email format → HTTP 400.
- Password shorter than 6 chars → HTTP 400.
- BetterAuth server error → HTTP 500.

---

## AC-AUTH-02 — Sign in with email and password

**Preconditions:**
- User is registered and has a valid BetterAuth account.

**Given-When-Then:**
- **Given** the user submits correct email and password.
- **When** the sign-in request is processed by BetterAuth.
- **Then** a valid session (JWT or cookie) is returned and the `users` collection role is included in the response.

**Expected behavior:**
- HTTP 200 with `{ success: true, session: { token, expiresAt }, user: { id, role } }`.

**Success conditions:**
- Session issued.
- Role (`passenger` \| `operator` \| `admin`) returned.

**Failure and edge cases:**
- Invalid email or password → HTTP 401.
- Missing fields → HTTP 400.

---

## AC-AUTH-03 — Sign in with Google

**Preconditions:**
- Google OAuth is configured in BetterAuth.

**Given-When-Then:**
- **Given** the user selects Google sign-in and completes the OAuth flow.
- **When** BetterAuth receives the Google callback with a valid `code`.
- **Then** a BetterAuth user record is created or linked, a session is issued, and the user is redirected to their role-based dashboard.

**Expected behavior:**
- HTTP 302 redirect to `/dashboard/passenger`, `/dashboard/operator`, or `/dashboard/admin` based on role, or `/auth/login?error=oauth_failed` on failure.

**Success conditions:**
- Session issued after Google OAuth.
- Role-based redirect performed.

**Failure and edge cases:**
- OAuth cancelled or failed → user returns to `/auth/login` with error.
- Invalid authorization code → error shown on login page.

---

## AC-AUTH-04 — Sign out

**Preconditions:**
- User has an active session (JWT or cookie).

**Given-When-Then:**
- **Given** an authenticated user calls `POST /auth/signout`.
- **When** the sign-out request is processed.
- **Then** the session is invalidated and subsequent requests to protected routes return HTTP 401 or redirect to login.

**Expected behavior:**
- HTTP 200 with `{ success: true, message: "Signed out successfully" }`.

**Success conditions:**
- Session invalidated.
- Protected routes inaccessible without re-authentication.

**Failure and edge cases:**
- Invalid or missing session → HTTP 401.

---

## AC-AUTH-05 — Protected routes require valid session

**Preconditions:**
- Protected routes exist: `/api/bookings`, `/api/user/*`, `/api/operator/*`, `/api/admin/*`.

**Given-When-Then:**
- **Given** an unauthenticated request to a protected route.
- **When** Express auth middleware validates the session.
- **Then** the request returns HTTP 401 or redirects to login.

**Success conditions:**
- Unauthenticated access blocked with HTTP 401.

**Failure and edge cases:**
- Expired session → HTTP 401 / redirect to login.
- Missing Authorization header → HTTP 401.
