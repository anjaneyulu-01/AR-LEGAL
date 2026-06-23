# AR LEGAL — K. Raghava Ramana & Associates

> **Enterprise Law Practice Management System**
> _Delivering Strategic Legal Solutions with Integrity, Experience & Excellence._

A full-stack, production-ready platform that digitises the operations of a law firm
while serving as a premium public-facing website. It combines a luxury corporate
marketing site with a complete, role-based case-management back office (Admin, Staff,
Client).

---

## ✨ Features

### Public Website
- Home, About, Practice Areas, Team, Services, Contact
- **Consultation Booking** & **Contact** forms → captured as CRM leads
- **Public Case Tracking** (case number + registered mobile, no login required)

### Role-Based Platform
| Role | Capabilities |
|------|--------------|
| **Admin** (Raghava Sir) | Full access — cases, clients, team, hearings, tasks, CRM, analytics |
| **Staff** (Sr/Jr Associates, Clerks) | Assigned cases, status updates, documents, hearing notes, tasks |
| **Client** | Own cases, timeline, hearing dates, downloadable documents |

### Core Modules
- **Case Management** — full CRUD, auto case numbers, timeline, internal notes, search & filters
- **Case Assignment** — lead + supporting lawyers, reassignment, workload tracking, auto-notifications
- **Team Management** — employees, roles, performance, public-profile toggle
- **Hearing Management** — calendar (today / week / upcoming), outcomes, reminders
- **Document Management** — upload / download / categorise, client-visibility flag (S3-ready)
- **Task Management** — assign, prioritise, status workflow
- **Notifications** — bell dropdown + center (architecture ready for real-time/WhatsApp/SMS)
- **CRM** — website leads pipeline → convert to client
- **Analytics** — cases by status/type, monthly growth, employee workload, activity feed

---

## 🧱 Tech Stack

**Frontend:** React (Vite) · Tailwind CSS · React Router · Axios · React Hook Form · Framer Motion · Recharts
**Backend:** Node.js · Express · Mongoose
**Database:** MongoDB Atlas
**Auth:** JWT + Role-Based Access Control
**Uploads:** Multer (local storage, architecture ready for AWS S3)
**Deployment:** Render (frontend + backend) · MongoDB Atlas

---

## 📂 Monorepo Structure

```
AR-Legal/
├── backend/            # Express REST API
│   └── src/
│       ├── config/         # env + db connection
│       ├── controllers/    # request handlers
│       ├── middleware/      # auth, rbac, upload, error
│       ├── models/         # 10 Mongoose schemas
│       ├── routes/         # versioned REST routes (/api/v1)
│       ├── services/       # notifications, activity log
│       ├── utils/          # helpers, seed script
│       └── uploads/        # local document storage
├── frontend/           # React (Vite) SPA
│   └── src/
│       ├── components/     # ui primitives, public + dashboard
│       ├── context/        # AuthContext
│       ├── hooks/          # useFetch
│       ├── layouts/        # Public + Dashboard layouts
│       ├── pages/          # public, auth, dashboard, feature modules
│       ├── routes/         # ProtectedRoute, RoleRedirect
│       ├── services/       # axios client + typed API modules
│       └── utils/          # constants, formatters
└── docs/               # ARCHITECTURE, API, DEPLOYMENT
```

---

## 🚀 Local Setup

### Prerequisites
- Node.js ≥ 18
- A MongoDB Atlas connection string (or local MongoDB)

### 1. Backend
```bash
cd backend
cp .env.example .env        # then edit MONGO_URI + JWT_SECRET
npm install
npm run seed                # creates firm team + demo data
npm run dev                 # http://localhost:5000
```

### 2. Frontend
```bash
cd frontend
cp .env.example .env        # default works with the Vite proxy
npm install
npm run dev                 # http://localhost:5173
```

### Demo Logins (after seeding)
| Role | Email | Password |
|------|-------|----------|
| Admin | `admin@arlegal.in` | `Admin@12345` |
| Staff | `vishal.porandla@arlegal.in` | `Admin@12345` |
| Client | `client@arlegal.in` | `Admin@12345` |

> Public case tracking demo: case `AR-<year>-0001` with the seeded client's phone.

---

## 📖 Documentation
- [Architecture](docs/ARCHITECTURE.md) — system design, data model, security
- [API Reference](docs/API.md) — all endpoints
- [Deployment Guide](docs/DEPLOYMENT.md) — Render + Atlas

---

## 🛣️ Roadmap (Future-Ready Architecture)
The codebase is structured to add, without rework:
- AI Legal Assistant / Order Summarisation / Research / Notice Generator
- WhatsApp & SMS notifications (single `notification.service` choke-point)
- Real-time updates (Socket.IO) on notification create
- eCourt integration · Online payments · Multi-branch support · AWS S3 documents

---

© K. Raghava Ramana & Associates · Practising since 2013
