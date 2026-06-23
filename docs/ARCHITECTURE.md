# AR LEGAL — System Architecture

## 1. Overview

AR LEGAL is a three-tier application:

```
┌───────────────────────────┐      HTTPS / JSON      ┌──────────────────────────┐      Mongoose      ┌────────────────┐
│   React SPA (Vite)         │ ───────────────────▶  │  Express REST API        │ ─────────────────▶ │  MongoDB Atlas │
│   - Public website         │ ◀───────────────────  │  /api/v1 · JWT + RBAC    │ ◀───────────────── │  (10 models)   │
│   - Admin/Staff/Client app │                       │  Multer uploads          │                    │                │
└───────────────────────────┘                       └──────────────────────────┘                    └────────────────┘
                                                              │
                                                              ▼  local disk (S3-ready)
                                                       src/uploads/*
```

- **Stateless API**: JWT bearer tokens (also issued as an httpOnly cookie). Horizontally scalable.
- **Versioned API** under `/api/v1` for forward compatibility.
- **Service layer** isolates cross-cutting concerns (notifications, activity logging) so future
  channels (real-time, WhatsApp, SMS) plug into one place.

## 2. Authentication & Authorization

- **Login** → `bcrypt` password compare → JWT signed with `JWT_SECRET` (payload: `{ id, role }`).
- Token sent via `Authorization: Bearer` **or** httpOnly cookie.
- `protect` middleware loads the live user, checks `isActive` and `changedPasswordAfter`.
- `authorize(...roles)` enforces RBAC per route.
- **Password reset**: SHA-256 hashed token stored, raw token emailed (returned in dev for testing).

### Role matrix
| Resource | Admin | Staff | Client |
|----------|:-----:|:-----:|:------:|
| Cases (all) | ✅ | assigned only | own only |
| Create/edit case | ✅ | ✅ | ❌ |
| Delete case | ✅ | ❌ | ❌ |
| Assign case | ✅ | ❌ | ❌ |
| Clients | ✅ | ✅ | ❌ |
| Team mgmt | ✅ | ❌ | ❌ |
| Internal notes | ✅ | ✅ | ❌ (hidden) |
| Documents | ✅ | ✅ | client-visible only |
| CRM | ✅ | ✅ | ❌ |
| Analytics | ✅ | own (staff dash) | own (portal) |

Data scoping is enforced server-side in every controller (`scopeForRole`, `accessibleCaseIds`,
`assertCaseAccess`) — the frontend route guards are convenience, not the security boundary.

## 3. Data Model

Ten collections with relationships and indexes:

```
User ─┬─< CaseAssignment >─┬─ Case ──< Hearing
      │                    ├─ Case ──< Document
      │                    ├─ Case ──< Task
Client ─< Case             └─ Case (timeline[], notes[] embedded)
User (client) ─ Client (portal link)
Notification (per-recipient)   ActivityLog (audit feed)   Inquiry (CRM lead → Client)
```

### Key design decisions
- **Denormalised assignees** on `Case` (`leadLawyer`, `supportingLawyers`) for fast "my cases"
  queries; `CaseAssignment` remains the authoritative, auditable record.
- **Embedded `timeline` & `notes`** on `Case` — read together with the case, `visibleToClient`
  flag filters client exposure at the API layer.
- **Document** stores `storageKey` + `provider` so switching local→S3 needs no schema change.
- **Indexes** on every common query path (status, type, priority, dates, recipient, text search).

## 4. Frontend Architecture

- **AuthContext** restores session from token on mount (`/auth/me`), exposes `login/logout/refresh`.
- **ProtectedRoute / RoleRedirect** gate `/app` (admin+staff) and `/portal` (client).
- **Service layer** (`services/index.js`) wraps a single configured axios instance with
  interceptors (token injection, 401 redirect, error normalisation).
- **useFetch** hook standardises loading/error/refetch for list & detail screens.
- Shared **UI primitives** (`components/ui`) and **dashboard chrome** keep modules consistent.

## 5. Cross-Cutting Concerns

- **Notifications** — `notification.service.notify()` is the single creation point; a future
  worker can fan out to real-time sockets / WhatsApp / SMS by reading unsent rows.
- **Activity log** — fire-and-forget audit entries power the admin Recent Activity feed.
- **Error handling** — central Express error middleware maps Mongoose/JWT/Multer errors to a
  consistent `{ success, message, details? }` envelope.

## 6. Security Best Practices
- `helmet`, `cors` (credentialed, origin-locked), `express-mongo-sanitize`, rate limiting on `/api`.
- Passwords hashed with bcrypt (cost 12); secrets never returned (`select:false`, `toSafeJSON`).
- File-type allowlist + size limit on uploads; documents served behind access checks.
- JWT invalidation on password change; soft-delete (deactivation) preserves audit integrity.

## 7. Scalability & Future Architecture
- Stateless API → run N instances behind a load balancer.
- Move uploads to S3 (`provider: 's3'`) + signed URLs.
- Add Redis for rate-limit store & caching dashboards.
- Introduce a queue (BullMQ) for notification fan-out and AI jobs (summarisation, research).
