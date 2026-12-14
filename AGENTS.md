# AGENTS.md — Railway Express

Compact guide for agents working in this repo. Every line is here because it is easy to get wrong.

## Repo layout
- `/api` — Express backend (the only package with code). Entry: `api/src/server.ts` → `api/src/app.ts`, listens on port 5000. Routes live under `api/src/modules/<feature>/*.router.ts` (only `availability` exists so far).
- `/client` — Next.js frontend. Empty / not scaffolded yet.
- `/docs` — planning docs only. Not source of truth for code.

## Developer commands (run from `/api`)
- `npm run dev` — `tsx watch src/server.ts` (port 5000). **`tsx` is not in devDependencies; install it before dev works.**
- `npm run typecheck` — `tsc --noEmit`
- `npm run build` — `tsc -p tsconfig.build.json` **broken**: `tsconfig.build.json` does not exist and `tsconfig.json` has `noEmit: true`.
- `npm test` — not configured (`echo "no test specified" && exit 1`).
- TypeScript: ES modules (`"type": "module"`, `module: nodenext`). Relative imports carry the `.ts` extension, e.g. `import app from "./app.ts"`.

## Stack & hard rules (verified)
- Backend language: TypeScript (api). Frontend planned: JavaScript/Next.js.
- Database: MongoDB Atlas with the **native driver only — no Mongoose.** (hard rule)
- Auth: BetterAuth (email/password + Google). BetterAuth owns credentials; our `users` collection stores only `role` linked to the BetterAuth user id. **No `passwordHash` in our collection.**
- Payments: SSLCommerz sandbox first. Booking confirms only after IPN validation — never mark paid on client-side redirect alone. Never log/persist card numbers, CVV, or expiry.
- Atomic seat check at booking time; no seat locking in MVP.
- Roles: Passenger (search/book/pay/view own bookings), Operator (trains, schedules, fares; own train bookings), Admin (users, roles, stations, reports).

## Environment
- No `.env` or `.env.example` committed. `.gitignore` currently ignores only `node_modules` — add `.env`, `dist`, `.next` when they exist.
- Keep `.env` local, never commit.

## What to skip
- No CI pipeline, no test suite, no ADR/RFC process, no PR review gates, no infra folder (solo project, minimal tooling). Don't look for them.
