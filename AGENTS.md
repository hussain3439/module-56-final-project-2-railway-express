# AGENTS.md — Railway Express

This file instructs AI coding agents working on this repository. Keep it updated as the project evolves.

## Project Overview
Solo personal project: a railway ticket booking web app. MVP scope — search trains, select seats, book, pay via SSLCommerz, user + admin dashboards. Web only, responsive.

## Tech Stack (Agreed)
- **Frontend:** Next.js (App Router), React, Tailwind CSS, shadcn UI
- **Backend:** Node.js, Express (runs on **Vercel**)
- **Database:** MongoDB Atlas with **native MongoDB driver** (NO Mongoose)
- **Auth:** BetterAuth (email/password + Google). BetterAuth owns credentials; our `users` collection stores only `role` linked to BetterAuth user id. **No `passwordHash` in our collection.**
- **Payments:** SSLCommerz (sandbox first). Booking confirms only after IPN validation. Never store card data.
- **Language:** JavaScript (confirmed)
- **Repo:** Single repository, `/client` (Next.js) + `/server` (Express) in one repo.

## Folder Structure (Agreed)
Single repository: `/client` + `/server` in one repo. Express runs on Vercel.

## Roles (Agreed)
- **Passenger** — search, book, pay, view own bookings. No cancel/refund in MVP.
- **Operator** — manage trains, schedules, fares; view bookings for own trains. Does NOT manage stations.
- **Admin** — manage users, role assignment, manage stations, reports.

## MVP Scope (Agreed)
Search trains, seat map view (available/booked), booking with atomic seat check, payment (SSLCommerz sandbox), user & admin dashboard.

## Postponed (Later — Not in MVP)
- Seat locking / temporary hold
- Cancel & refund

## Hard Rules
1. **No Mongoose.** Use the native MongoDB driver only.
2. **No card storage.** Never log or persist card numbers, CVV, or expiry.
3. **Booking confirms only after SSLCommerz IPN validation.** Do not mark a booking paid on client-side redirect alone.
4. **SSLCommerz sandbox first** during development.
5. **BetterAuth** handles all authentication (email/password + Google). We do NOT store `passwordHash` in our own `users` collection — only `role`.
6. **Atomic seat check at booking time.** A seat that is already `booked` cannot be booked again. No seat lock in MVP.
7. **Responsive web UI only.** No mobile apps.
8. **Keep tooling minimal.** No CI pipeline, no ADR/RFC process, no PR review gates, no infra folder.

## Environment
- `.env.example` is committed with placeholder keys.
- `.env` is local, gitignored, never committed.
- Separate env files for client and server.

## Working With This Repo
- This is a greenfield, empty repository (zero commits).
- **Do not install dependencies or write code until the user approves the plan and says "start coding".**
- Prefer small, focused files. One concern per file.
- Document any new folder or convention here in AGENTS.md.

## Conventions (Lightweight)
- Commits: conventional style optional — not enforced.
- Branches: feature/short-name from master — not enforced.
- No pull request rules (solo project).
