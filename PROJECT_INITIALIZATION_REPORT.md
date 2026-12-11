# Project Initialization Report — Railway Express

**Date:** 2026-12-11  
**Role:** Senior Software Architect / Engineering Lead  
**Status:** Draft — pending your language + structure choice  
**Workspace:** `C:\Programminghero Batch-14\Milstone-10\Final Project-2\module-56-final-project-2-railway-express`  
**Constraint:** Greenfield, empty repo (zero commits). No code written, no dependencies installed.

---

## 1. Agreed Decisions (from your input)

| Area | Decision |
|------|----------|
| Project type | Solo personal project, web only, responsive |
| Frontend | HTML/CSS/JS, React, Next.js, Tailwind CSS, shadcn UI |
| Backend | Node.js, Express |
| Database | MongoDB with **native MongoDB driver** (NO Mongoose) |
| Auth | BetterAuth (email/password + Google) |
| Payments | SSLCommerz (sandbox first). Never store card data. Booking confirms only after IPN validation |
| MVP scope | Search trains, seat select, booking, payment, user & admin dashboard |
| Scale / compliance | Small scale, no compliance rules |
| Repo layout | Single repository (client + server together), not separate repos |
| Process | Simple. README.md, AGENTS.md, .gitignore, .env.example only. No ADR/RFC, no CI, no infra folder, no PR rules |
| Language | Open — JavaScript vs TypeScript (see §2). You choose. |

---

## 2. Language Choice: JavaScript vs TypeScript

Pending your decision. Pros/cons for this solo project:

### JavaScript

**Pros**
- Zero build/type setup — fastest to start
- Matches your existing knowledge (no new syntax to learn)
- Fewer config files (`tsconfig.json`, type definitions)
- Native MongoDB driver and Express work naturally in JS

**Cons**
- No compile-time type checking — runtime errors more likely
- Harder to refactor as the codebase grows
- No IntelliSense for your own data shapes (bookings, trains, users)
- shadcn UI ships TypeScript by default (more friction in JS)

### TypeScript

**Pros**
- Catches booking/payment type errors before runtime
- Better IDE autocomplete for Express req/res, MongoDB documents, BetterAuth session
- shadcn UI is TypeScript-native — smoother integration
- Self-documenting code (interfaces for Train, Booking, User, Seat)

**Cons**
- Initial setup overhead (`tsconfig`, `@types`, type definitions)
- Build step required (Next.js handles this, Express needs `ts-node` or build)
- Slightly slower initial velocity for a solo MVP

**My recommendation:** TypeScript. Since you're using Next.js + shadcn UI (both TS-first) and handling payments/bookings where type safety prevents costly bugs, TS pays off quickly even for a solo project. But it's your call.

---

## 3. Single-Repo Structure Options

Both options keep client + server in **one repository**.

### Option A: `/client` + `/server` folders (Recommended)

```
railway-express/
├── client/                 # Next.js frontend (App Router)
│   ├── app/
│   ├── components/
│   ├── lib/
│   ├── public/
│   ├── package.json
│   └── next.config.js
├── server/                 # Express backend
│   ├── src/
│   │   ├── controllers/
│   │   ├── models/         # native MongoDB driver collections
│   │   ├── routes/
│   │   ├── middleware/     # BetterAuth, auth guards
│   │   ├── services/       # SSLCommerz, seat locking
│   │   ├── db/             # MongoDB connection (native driver)
│   │   └── app.js
│   ├── package.json
│   └── .env
├── .gitignore
├── .env.example
├── README.md
├── AGENTS.md
└── package.json            # root scripts (optional convenience)
```

**Pros**
- Clean separation of concerns — frontend and backend are easy to reason about
- Express runs on its own port; Next.js on its own port (dev proxy)
- Easy to deploy client and server independently later if needed
- No fighting Next.js App Router to host a custom Express server

**Cons**
- Two `package.json` files, two installs
- CORS config needed between client and server in development
- Environment variables in two places

### Option B: Next.js full-stack (App Router API routes)

```
railway-express/
├── app/
│   ├── (client)/           # UI routes
│   └── api/                # Next.js API routes (server functions)
├── lib/
│   ├── db.ts               # native MongoDB driver
│   ├── auth.ts             # BetterAuth
│   └── sslcommerz.ts
├── components/
├── package.json
├── .gitignore
├── .env.example
├── README.md
└── AGENTS.md
```

**Pros**
- One project, one install, one dev server
- No CORS between frontend and backend API routes
- Next.js handles TypeScript and builds automatically

**Cons**
- You said you want **Express** specifically — Next.js API routes are not Express
- Mixing Express middleware (BetterAuth, SSLCommerz IPN) into Next.js route handlers is awkward
- Harder to run a standalone Express server later if you outgrow Next.js API routes

**My recommendation:** Option A (`/client` + `/server`). You explicitly want Express, and keeping them side-by-side in one repo is the simplest honest split for a solo project.

---

## 4. Missing / Pending Items — Your Choice Needed

1. **Language:** JavaScript or TypeScript? (Recommendation: TypeScript)
2. **Structure:** Option A (`/client` + `/server`) or Option B (Next.js full-stack)? (Recommendation: Option A)

Once you confirm these two, I will:
- Create the folder structure (empty placeholder files only)
- Write `.gitignore`, `.env.example`, `README.md`, `AGENTS.md`
- Install nothing, commit nothing, make no irreversible changes

---

## 5. Key Rules (to be encoded in AGENTS.md)

- Native MongoDB driver only — **no Mongoose**
- Booking confirms only after SSLCommerz IPN validation
- Never store card data
- SSLCommerz sandbox first
- BetterAuth for email/password + Google
- Responsive web UI only
- Keep tooling minimal; no CI, no ADR process, no PR gates
