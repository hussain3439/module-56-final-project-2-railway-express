# Responsive Web UI — Acceptance Criteria

**Approved feature:** Responsive design — mobile-first, works on desktop (MVP scope item 9; SRS DB-04, NF-01, NF-02).

---

## AC-UI-01 — Responsive layout on mobile and desktop

**Preconditions:**
- Client is a web browser (Next.js App Router).
- Viewport width is ≥ 320px (mobile) or ≥ 1024px (desktop).

**Given-When-Then:**
- **Given** the user accesses any application page.
- **When** the page renders on a mobile or desktop viewport.
- **Then** the layout adapts to the viewport width without horizontal overflow or broken UI.

**Expected behavior:**
- UI renders correctly on viewports ≥ 320px and ≥ 1024px.
- No mobile app build artifacts exist (web only).

**Success conditions:**
- Responsive design confirmed on mobile and desktop viewports.
- Web-only delivery (no iOS/Android artifacts).

**Failure and edge cases:**
- Layout breaks on small viewport → UI defect.
- Horizontal overflow on mobile → UI defect.
