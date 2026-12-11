# Railway Express — Database Indexes

**Source:** `docs/project-brief.md`, `docs/requirements.md`, `docs/mvp-scope.md`, `docs/requirements/srs.md`, `docs/architecture.md`, `docs/database-design.md`, `PLANNING_AND_ARCHITECTURE.md`, `AGENTS.md`  
**Status:** Planning only. Zero code written. Zero dependencies installed.  
**Constraint:** Index design only. No application code. MongoDB native driver.

---

## 1. Indexes and Unique Constraints

| Collection | Index Fields | Type | Unique | Purpose |
|------------|-------------|------|--------|---------|
| `users` | `_id` | Single | Yes (implicit) | Primary key; references BetterAuth user id |
| `users` | `role` | Single | No | Query users by role for admin dashboard |
| `stations` | `code` | Single | Yes | Station code lookup; prevent duplicate codes |
| `stations` | `city` | Single | No | Search stations by city |
| `trains` | `trainNumber` | Single | Yes | Train number lookup; prevent duplicates |
| `trains` | `operatorId` | Single | No | List trains by operator |
| `schedules` | `trainId` | Single | No | List schedules by train |
| `schedules` | `sourceStationId` | Single | No | Search schedules from source station |
| `schedules` | `destStationId` | Single | No | Search schedules to destination station |
| `schedules` | `sourceStationId` + `destStationId` + `travelDate` | Compound | No | Optimize train search by route and date |
| `schedules` | `isActive` | Single | No | Filter active schedules |
| `seats` | `scheduleId` + `travelDate` + `coachId` + `seatNo` | Compound | Yes | Unique seat per schedule-run-date; atomic lookup |
| `seats` | `status` | Single | No | Query available vs booked seats |
| `seats` | `scheduleId` + `travelDate` + `status` | Compound | No | Efficient seat availability check per schedule-run |
| `bookings` | `pnr` | Single | Yes | Unique booking reference |
| `bookings` | `userId` | Single | No | List passenger bookings |
| `bookings` | `userId` + `status` | Compound | No | List passenger bookings by status |
| `bookings` | `scheduleId` | Single | No | List bookings per schedule |
| `bookings` | `status` | Single | No | Query bookings by status (pending/confirmed/failed) |
| `payments` | `bookingId` | Single | Yes | One payment per booking |
| `payments` | `sslcommerzTransactionId` | Single | Yes | SSLCommerz transaction lookup |
| `payments` | `status` | Single | No | Query payments by status |

---

## 2. Index Justification

| Index | Justification |
|-------|---------------|
| `users._id` (unique) | Primary key; links to BetterAuth user. Required for role-based access. |
| `users.role` | Admin dashboard lists users by role. |
| `stations.code` (unique) | Station codes must be unique; used in search and schedule creation. |
| `trains.trainNumber` (unique) | Train numbers must be unique; used in train management. |
| `trains.operatorId` | Operator dashboard lists own trains. |
| `schedules.sourceStationId` + `destStationId` | Core search query: find trains between two stations. |
| `schedules.sourceStationId` + `destStationId` + `travelDate` | Optimizes search by route and date together. |
| `seats.scheduleId` + `travelDate` + `coachId` + `seatNo` (unique) | Prevents duplicate seat documents for same schedule-run-date; enables atomic seat lookup. |
| `seats.scheduleId` + `travelDate` + `status` | Efficient seat availability check when rendering seat map. |
| `bookings.pnr` (unique) | Each booking must have a unique PNR. |
| `bookings.userId` + `status` | Passenger dashboard: "my bookings" filtered by status. |
| `payments.bookingId` (unique) | One payment record per booking; enforces 1:1 relationship. |
| `payments.sslcommerzTransactionId` (unique) | SSLCommerz transaction IDs must be unique; used in IPN validation. |

---

## 3. Index Creation Notes (Native Driver)

All indexes are created via the MongoDB native driver (`collection.createIndex()`), not Mongoose.

Example index creation pattern (illustrative only — not application code):

```javascript
// seats collection: compound unique index for atomic seat lookup
await db.collection('seats').createIndex(
  { scheduleId: 1, travelDate: 1, coachId: 1, seatNo: 1 },
  { unique: true }
);

// seats collection: availability check
await db.collection('seats').createIndex(
  { scheduleId: 1, travelDate: 1, status: 1 }
);

// bookings collection: unique PNR
await db.collection('bookings').createIndex(
  { pnr: 1 },
  { unique: true }
);
```

---

## 4. Ambiguities (Flagged, Not Assumed)

| ID | Ambiguity | Impact on Indexes |
|----|-----------|-------------------|
| AMB-IX-01 | Expected search volume per schedule-run | Affects whether compound index on `scheduleId + travelDate + status` is sufficient or if additional indexes needed |
| AMB-IX-02 | Whether admin reports need date-range queries on `bookings.createdAt` | May require additional index on `createdAt` for reports |
| AMB-IX-03 | Whether operator needs to search bookings by date range | May require compound index on `scheduleId + createdAt` |

---

**No application code written. This index design is derived exclusively from approved project documents. Nothing is invented.**
