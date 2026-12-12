# Railway Express

Railway Express is a web application that lets passengers search trains, view seat availability, book seats, and pay online. Train operators manage their trains, schedules, and fares. Platform admins manage users, roles, stations, and reports.

## Tech Stack

| Layer | Technology |
|-------|------------|
| Language | JavaScript |
| Frontend | Next.js (App Router), React |
| Styling | Tailwind CSS + shadcn UI |
| Backend | Node.js + Express.js |
| Database | MongoDB Atlas (native driver — no Mongoose) |
| Authentication | BetterAuth (email/password + Google) |
| Payments | SSLCommerz Sandbox |
| Hosting | Vercel |

## Folder Structure

```
railway-express/
├── client/                 # Next.js frontend (App Router)
├── server/                 # Express backend (runs on Vercel)
├── docs/                   # Planning documentation
├── .gitignore
├── .env.example
├── package.json
└── README.md
```

## Roles

| Role | Responsibilities |
|------|-----------------|
| Passenger | Search trains, view seats, book tickets, pay, view own bookings and profile |
| Operator | Manage trains, coach layouts, schedules, routes, and fares; view bookings for own trains |
| Admin | Manage users, assign roles, manage stations, view reports and dashboard stats |

## MVP Scope

- Search trains by source, destination, and date
- View seat availability per schedule and date
- Create bookings with atomic seat-check (no double-booking)
- Pay via SSLCommerz sandbox with IPN validation
- View own bookings and profile (passenger)
- Manage trains, schedules, and fares (operator)
- Manage users, roles, stations, and view reports (admin)
- Authenticate with email/password or Google via BetterAuth

## Hard Rules

1. No Mongoose — native MongoDB driver only
2. No card storage — never log or persist card numbers, CVV, or expiry
3. Booking confirms only after SSLCommerz IPN validation
4. SSLCommerz sandbox first during development
5. BetterAuth handles all authentication — users collection stores only `role`
6. Atomic seat check at booking time — no seat locking in MVP
7. Responsive web UI only — no mobile apps
8. Keep tooling minimal — no CI pipeline, no ADR/RFC process, no PR review gates, no infra folder

## Status

Planning phase complete. Zero code written. Zero dependencies installed.
