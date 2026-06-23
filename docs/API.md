# AR LEGAL — API Reference

**Base URL:** `/api/v1`
**Auth:** `Authorization: Bearer <token>` (or httpOnly `token` cookie)
**Response envelope:**
```json
{ "success": true, "message": "…", "data": { }, "meta": { "page": 1, "total": 0 } }
```
Errors: `{ "success": false, "message": "…", "details": [ ] }`

Roles: 🟢 public · 🔵 any authenticated · 🟣 admin · 🟠 admin+staff · 🟡 client

---

## Auth — `/auth`
| Method | Path | Access | Body |
|---|---|---|---|
| POST | `/register` | 🟢 | name, email, phone, password (creates **client**) |
| POST | `/login` | 🟢 | email, password |
| POST | `/logout` | 🟢 | — |
| POST | `/forgot-password` | 🟢 | email |
| POST | `/reset-password/:token` | 🟢 | password |
| GET | `/me` | 🔵 | — |
| PATCH | `/update-profile` | 🔵 | name, phone, bio, qualification… |
| PATCH | `/update-password` | 🔵 | currentPassword, newPassword |

## Users / Team — `/users`
| Method | Path | Access | Notes |
|---|---|---|---|
| GET | `/team` | 🟢 | public team (isPublic staff) |
| GET | `/staff` | 🟠 | lightweight list for dropdowns |
| GET | `/:id/workload` | 🟠 | performance metrics |
| GET | `/` | 🟣 | list users (`?role&search&isActive`) |
| POST | `/` | 🟣 | create staff/admin/client |
| GET | `/:id` | 🟣 | — |
| PATCH | `/:id` | 🟣 | update |
| DELETE | `/:id` | 🟣 | deactivate (soft) |

## Clients — `/clients`
| Method | Path | Access |
|---|---|---|
| GET | `/` (`?search&page&limit`) | 🟠 |
| GET | `/:id` | 🟠 |
| POST | `/` | 🟠 |
| PATCH | `/:id` | 🟠 |
| DELETE | `/:id` | 🟣 |
| POST | `/:id/portal-access` | 🟠 | creates linked client login |

## Cases — `/cases`
| Method | Path | Access | Notes |
|---|---|---|---|
| POST | `/track` | 🟢 | body: caseNumber, phone |
| GET | `/` | 🔵 | role-scoped; `?status&caseType&priority&client&search&page` |
| GET | `/:id` | 🔵 | role-scoped; client view strips internal notes |
| POST | `/` | 🟠 | auto `caseNumber` if omitted |
| PATCH | `/:id` | 🟠 | status change → client notified + timeline |
| DELETE | `/:id` | 🟣 | — |
| POST | `/:id/notes` | 🟠 | internal note |
| POST | `/:id/timeline` | 🟠 | timeline entry (`visibleToClient`) |
| POST | `/:id/assign` | 🟣 | leadLawyer + supportingLawyers[] |
| GET | `/:id/assignments` | 🟠 | assignment history |

## Hearings — `/hearings`
| Method | Path | Access |
|---|---|---|
| GET | `/` (`?from&to&case&outcome`) | 🔵 |
| GET | `/today` | 🟠 |
| POST | `/` | 🟠 |
| PATCH | `/:id` | 🟠 |
| DELETE | `/:id` | 🟠 |

## Tasks — `/tasks`
| Method | Path | Access | Notes |
|---|---|---|---|
| GET | `/` | 🟠 | staff sees own |
| POST | `/` | 🟠 | notifies assignee |
| PATCH | `/:id` | 🟠 | staff limited to own |
| DELETE | `/:id` | 🟣 | — |

## Documents — `/documents`
| Method | Path | Access | Notes |
|---|---|---|---|
| GET | `/?case=:id` | 🔵 | client sees visible only |
| POST | `/` | 🟠 | multipart `file` + case, title, category, visibleToClient |
| GET | `/:id/download` | 🔵 | access-checked |
| PATCH | `/:id` | 🟠 | metadata |
| DELETE | `/:id` | 🟠 | — |

## Notifications — `/notifications`
| Method | Path | Access |
|---|---|---|
| GET | `/` (`?unread=true`) | 🔵 |
| GET | `/unread-count` | 🔵 |
| PATCH | `/read-all` | 🔵 |
| PATCH | `/:id/read` | 🔵 |
| DELETE | `/:id` | 🔵 |

## Inquiries / CRM — `/inquiries`
| Method | Path | Access | Notes |
|---|---|---|---|
| POST | `/` | 🟢 | lead capture (Contact / Consultation) |
| GET | `/` (`?status&source&search`) | 🟠 | — |
| PATCH | `/:id` | 🟠 | status / notes / assignment |
| POST | `/:id/convert` | 🟠 | promote lead → Client |
| DELETE | `/:id` | 🟣 | — |

## Dashboard — `/dashboard`
| Method | Path | Access | Returns |
|---|---|---|---|
| GET | `/admin` | 🟣 | stats, casesByStatus, casesByType, monthlyGrowth, employeeWorkload, recentActivity |
| GET | `/staff` | 🟠 | stats, today/upcoming hearings, tasks, recent cases |
| GET | `/client` | 🟡 | stats, cases, nextHearing |
| GET | `/activity` | 🟣 | recent activity feed |

---

### Health
`GET /health` → `{ success, service, env, time }`
