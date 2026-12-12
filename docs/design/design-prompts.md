# Railway Express — Design Prompts

**Purpose:** Step-by-step design prompts to guide the design of the Railway Express application before any code is written.

**Source:** `docs/project-brief.md`, `docs/mvp-scope.md`, `docs/requirements/srs.md`, `docs/architecture.md`, `docs/database-design.md`, `docs/api-documentation.md`, `docs/AGENTS.md`  
**Status:** Planning only. Zero code written. Zero dependencies installed.

---

## How to Use This Document

Each section contains a numbered design prompt. Work through them in order. Each prompt asks you to make a specific design decision. Record your answers in the corresponding design document (or note them here) before moving to the next section.

Do not implement code. These prompts are for design and decision-making only.

---

## Step 1: Define the Application Boundary

1.1 List every page the application needs, grouped by role (public, passenger, operator, admin).

1.2 For each page, write its URL path and its purpose in one sentence.

1.3 Identify which pages require authentication and which are public.

1.4 Confirm no mobile app pages are included (web only per AGENTS.md Hard Rule 7).

**Expected output:** A page inventory table (similar to `docs/page-list.md`).

---

## Step 2: Define Roles and Permissions

2.1 List every user role (passenger, operator, admin).

2.2 For each role, list what they can do and what they cannot do.

2.3 Create a permission matrix: rows = resources, columns = roles, cells = allowed/denied.

2.4 Identify any cross-role restrictions (e.g., operator cannot access another operator's trains).

**Expected output:** A roles-and-permissions matrix (similar to SRS Section 4).

---

## Step 3: Design the Data Model

3.1 List every collection in MongoDB Atlas.

3.2 For each collection, list every field with its data type and whether it is required.

3.3 Identify which fields are unique (e.g., `stations.code`, `trains.trainNumber`, `bookings.pnr`).

3.4 Identify all relationships between collections (one-to-many, one-to-one).

3.5 Confirm no `passwordHash`, `email`, or `name` is stored in the `users` collection (BetterAuth owns credentials per AGENTS.md Hard Rule 5).

3.6 Confirm no `locked` seat status exists (seat locking postponed per AGENTS.md Hard Rule 6).

3.7 Confirm no `cancelled` booking status exists (cancel/refund postponed per AGENTS.md Hard Rule 2).

**Expected output:** A collection schema document (similar to `docs/database-design.md`).

---

## Step 4: Design Database Indexes

4.1 For each collection, list the indexes needed for query performance.

4.2 Mark which indexes are unique.

4.3 Justify each index (which query it supports).

4.4 Confirm indexes will be created via native MongoDB driver (no Mongoose per AGENTS.md Hard Rule 1).

**Expected output:** An index design document (similar to `docs/database-indexes.md`).

---

## Step 5: Design API Endpoints

5.1 List every API endpoint with its HTTP method and URL path.

5.2 For each endpoint, define:
   - Purpose
   - Request parameters/body
   - Response structure (success and error)
   - Authentication required (yes/no)
   - Role required (if any)

5.3 Group endpoints by module (auth, public, passenger, operator, admin, payment).

5.4 Define a standard error response shape used by all endpoints.

5.5 Confirm no duplicate endpoints exist.

**Expected output:** An API documentation document (similar to `docs/api-documentation.md`).

---

## Step 6: Design the Booking Flow

6.1 Describe the passenger booking flow step by step (search → seat map → select seats → create booking → initiate payment → IPN → confirmation).

6.2 Define how atomic seat check works: what happens when two passengers try to book the same seat simultaneously.

6.3 Define booking statuses: `pending`, `confirmed`, `failed`. Confirm no `cancelled` status exists.

6.4 Define PNR generation: how is a unique PNR created?

6.5 Define what happens if IPN never arrives (booking remains `pending`).

**Expected output:** A booking flow document.

---

## Step 7: Design the Payment Flow

7.1 Describe how SSLCommerz payment initiation works (server calls sandbox API, returns session URL).

7.2 Describe how the `payments` record is created before redirect (`status = "initiated"`).

7.3 Describe how IPN validation works (server-to-server webhook, validates transaction ID + amount + status).

7.4 Define what happens on valid success IPN: `bookings.status = "confirmed"`, `payments.status = "success"`, `seats.status = "booked"`, `seats.bookedBy = userId`.

7.5 Define what happens on fail/cancel IPN: `bookings.status = "failed"`, seats remain `available`, `payments.status = "failed" | "cancelled"`.

7.6 Confirm booking confirms ONLY after IPN validation — client-side return URL is never trusted (AGENTS.md Hard Rule 3).

7.7 Confirm no card data is ever logged or stored (AGENTS.md Hard Rule 2).

**Expected output:** A payment flow document.

---

## Step 8: Design Authentication and Authorization

8.1 Describe how BetterAuth handles registration, sign-in, and Google OAuth.

8.2 Describe how the `users` collection stores only `role` linked to BetterAuth user id.

8.3 Describe how Express middleware checks `user.role` on protected routes.

8.4 Define what happens on unauthenticated access (401 or redirect to login).

8.5 Define what happens on unauthorized role access (403 Forbidden).

**Expected output:** An auth flow document.

---

## Step 9: Design the Frontend Pages

9.1 For each public page (`/`, `/trains/[id]`, `/auth/login`, `/auth/register`), describe:
   - Layout
   - Form fields
   - API calls made
   - Error handling

9.2 For each passenger dashboard page, describe:
   - Layout
   - Data displayed
   - Actions available

9.3 For each operator dashboard page, describe:
   - Train creation/update form (coach layout)
   - Schedule creation/update form (route, times, fare)
   - Bookings list for own trains

9.4 For each admin dashboard page, describe:
   - User list with roles
   - Role change form
   - Station CRUD form
   - Reports and dashboard statistics

9.5 Confirm responsive design: mobile-first, works on desktop (AGENTS.md Hard Rule 7).

**Expected output:** A frontend page design document.

---

## Step 10: Design Error Handling and Edge Cases

10.1 List every error scenario (seat already booked, invalid input, database error, SSLCommerz API error, IPN validation failure).

10.2 For each error, define the HTTP status code and error message.

10.3 Define what happens when IPN is delayed (booking stays `pending`).

10.4 Define what happens when IPN validation fails (booking marked `failed`, seats remain `available`).

10.5 Define the 48-hour refund message shown when a seat becomes unavailable after payment initiation.

**Expected output:** An error handling document.

---

## Step 11: Review Against Hard Rules

11.1 Confirm no Mongoose is used anywhere (native MongoDB driver only).

11.2 Confirm no card data is stored or logged.

11.3 Confirm booking confirms only after IPN validation.

11.4 Confirm SSLCommerz sandbox is used (not production).

11.5 Confirm BetterAuth owns credentials; `users` collection stores only `role`.

11.6 Confirm no seat locking / temporary hold (postponed to Later).

11.7 Confirm no cancel/refund logic (postponed to Later).

11.8 Confirm web only, responsive design (no mobile apps).

11.9 Confirm minimal tooling: no CI pipeline, no ADR/RFC process, no PR review gates, no infra folder.

**Expected output:** A compliance checklist against AGENTS.md Hard Rules.

---

## Step 12: Final Design Review

12.1 Review every design decision against `docs/mvp-scope.md` to ensure nothing is out of scope.

12.2 Review every design decision against `docs/architecture.md` to ensure alignment.

12.3 Review every design decision against `docs/database-design.md` to ensure schema consistency.

12.4 Review every design decision against `docs/api-documentation.md` to ensure endpoint consistency.

12.5 Flag any unresolved decisions or ambiguities (do not assume — flag them).

**Expected output:** A final design sign-off document with any unresolved items listed.

---

**No code written. These prompts are for design and decision-making only.**
