# Railway Express — Technology Stack

**Source:** `docs/project-brief.md`, `docs/requirements.md`, `docs/mvp-scope.md`, `docs/requirements/srs.md`, `docs/architecture.md`, `PLANNING_AND_ARCHITECTURE.md`, `AGENTS.md`  
**Status:** Planning only. Zero code written. Zero dependencies installed.  
**Constraint:** Evaluation and finalization only. No installation.

---

## 1. Approved Technology Stack

| Layer | Choice | Purpose | Reason |
|-------|--------|---------|--------|
| Language | **JavaScript** | Application code | Approved decision D-01. Matches team skill; no TypeScript build step needed for MVP. |
| Frontend Framework | **Next.js (App Router)** | Web UI, routing, server-side rendering | React-based; App Router fits the page inventory in `docs/page-list.md`; Vercel-native deployment. |
| Styling | **Tailwind CSS + shadcn/ui** | Responsive UI components | Utility-first CSS; shadcn provides accessible, copy-paste components; mobile-first per NF-02. |
| Backend Framework | **Node.js + Express.js** | REST API, business logic | JavaScript runtime; minimal, unopinionated; fits single-repo `/server` structure. |
| Database | **MongoDB Atlas** | Document storage | Native driver only (no Mongoose per D-06/NF-04); cloud-managed; flexible schema for train/booking data. |
| Database Driver | **MongoDB Native Driver** | Data access | Approved D-06; avoids Mongoose overhead; direct collection access. |
| Authentication | **BetterAuth** | Auth (email/password + Google) | Approved D-08/AUTH-06; owns credentials (`passwordHash`, sessions); our `users` collection stores only `role`. |
| Payments | **SSLCommerz Sandbox** | Payment processing | Approved D-02/PAY-09; handles card data off-platform; server-to-server IPN validates before booking confirmation. |
| Hosting / Deployment | **Vercel** | Frontend + Express hosting | Approved D-05/NF-13; Next.js-native; supports Express API routes or serverless functions. |
| Validation | **Plain JavaScript** | Request/response validation | Simple JS validation for Express routes and client forms. No Zod dependency. |
| Testing | **Jest / Vitest** | Unit + integration tests | JavaScript-native; minimal setup; fits MVP scale. |

---

## 2. Evaluation Notes (Options Considered)

| Option | Considered | Decision |
|--------|------------|----------|
| TypeScript | Evaluated against JavaScript | **Not selected** — D-01 confirmed JavaScript. TypeScript adds build step and type definitions; not needed for MVP scale. |
| Mongoose | Evaluated against native driver | **Rejected** — D-06/NF-04 explicitly prohibit Mongoose. Native driver keeps stack lean. |
| Zod | Evaluated against plain JS | **Rejected** — Plain JavaScript validation is sufficient for MVP; avoids extra dependency. |
| Production SSLCommerz | Evaluated against sandbox | **Rejected for MVP** — D-02/PAY-09 require sandbox only. |
| Email provider (beyond auth) | Evaluated | **Excluded** — NF-12/out of scope; no email/SMS beyond auth. |
| CI/CD pipeline | Evaluated | **Rejected** — NF-10 minimal tooling; no CI pipeline for MVP. |
| Automatic refund | Evaluated for MVP | **Postponed** — Refund logic is future work; no automatic refund in MVP. |

---

## 3. Unresolved Decisions

| # | Decision | Options | Impact |
|---|----------|---------|--------|
| UQ-01 | Express deployment model on Vercel | API functions vs separate Node service | Affects `/server` structure and Vercel config. |
| UQ-02 | Train number and station code formats | Specific regex/validation rules | Affects validation schemas (Zod or plain JS). |
| UQ-03 | Admin approval for operator schedules | Required vs auto-publish | Affects schedule visibility logic in search. |
| UQ-04 | Max seats per booking | Numeric limit | Affects booking validation. |
| UQ-05 | Pending booking without IPN | Manual reconciliation vs auto-fail | Affects admin ops and payment reconciliation. |
| UQ-06 | Role sync with BetterAuth | Webhook vs manual | Affects auth flow implementation. |

---

## 4. Stack Justification Summary

- **JavaScript + Next.js + Express:** Single language across full stack; minimal learning curve for solo project; Vercel-aligned.
- **MongoDB Atlas + native driver:** Schema flexibility for train schedules and seat layouts; cloud-managed; no Mongoose overhead.
- **BetterAuth:** Offloads credential security; platform stores only `role`, satisfying AUTH-06 and NF-06.
- **SSLCommerz sandbox:** PCI-DSS scope offloaded to gateway; IPN validation ensures booking confirms only after server-verified payment.
- **Tailwind + shadcn/ui:** Rapid, responsive UI build; accessible components; matches 22-page inventory.
- **No CI/CD, no TypeScript, no Mongoose:** Minimal tooling per NF-10; reduces setup time for solo MVP.

**No dependencies installed. No code written. Awaiting your "start coding" to scaffold the repository.**
