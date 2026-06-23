# AR LEGAL — Deployment Guide

Deploy target: **Render** (backend Web Service + frontend Static Site) with **MongoDB Atlas**.

---

## 1. MongoDB Atlas
1. Create a free cluster at [mongodb.com/atlas](https://www.mongodb.com/atlas).
2. Database Access → add a user with a strong password.
3. Network Access → allow `0.0.0.0/0` (or Render's egress IPs).
4. Copy the connection string → set as `MONGO_URI` (append `/ar_legal`).

---

## 2. Backend → Render Web Service
- **Root Directory:** `backend`
- **Build Command:** `npm install`
- **Start Command:** `npm start`
- **Environment variables:**
  | Key | Value |
  |---|---|
  | `NODE_ENV` | `production` |
  | `PORT` | `10000` (Render injects its own; app reads `PORT`) |
  | `MONGO_URI` | _Atlas string_ |
  | `JWT_SECRET` | _long random string_ |
  | `JWT_EXPIRES_IN` | `7d` |
  | `CLIENT_URL` | `https://<your-frontend>.onrender.com` |
  | `MAX_FILE_SIZE_MB` | `15` |

> ⚠️ Local disk on Render is **ephemeral**. For persistent documents, attach a Render Disk
> or switch the Document provider to **AWS S3** (the schema is already S3-ready).

### Seed production (one-off)
From the Render Shell: `npm run seed` (or seed locally pointed at Atlas).

---

## 3. Frontend → Render Static Site
- **Root Directory:** `frontend`
- **Build Command:** `npm install && npm run build`
- **Publish Directory:** `dist`
- **Environment variable:**
  | Key | Value |
  |---|---|
  | `VITE_API_URL` | `https://<your-backend>.onrender.com/api/v1` |
- **Rewrite rule** (SPA routing): source `/*` → destination `/index.html` (Action: Rewrite).

---

## 4. CORS / Cookies
- Backend `CLIENT_URL` must exactly match the deployed frontend origin.
- In production the auth cookie uses `SameSite=None; Secure` — both apps must be HTTPS (Render is).
- The frontend also stores the JWT in `localStorage` and sends it as a Bearer token, so it works
  regardless of cross-site cookie policy.

---

## 5. Post-deploy checklist
- [ ] `GET https://<backend>/health` returns `success: true`
- [ ] Admin login works (`admin@arlegal.in`)
- [ ] Public Team page loads seeded members
- [ ] Submit a Contact inquiry → appears in CRM
- [ ] Public case tracking returns a seeded case
- [ ] Document upload + download works (verify disk/S3 persistence)

---

## 6. render.yaml (optional Blueprint)
A `render.yaml` at the repo root lets you deploy both services as a Blueprint —
fill in the secrets in the Render dashboard after import.
