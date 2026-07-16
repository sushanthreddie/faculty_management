# Faculty Management System

Full-stack faculty management ERP:

- **`backend/`** — Spring Boot REST API (unchanged from your original
  project, aside from removing the old static HTML/CSS/JS frontend it used
  to serve — see below).
- **`frontend/`** — brand new **React + Vite** single-page app that replaces
  the old vanilla JS frontend, talking to the same backend API.

## Quick start

**1. Backend** (needs MySQL running, configured in
`backend/src/main/resources/application.properties`):

```bash
cd backend
./mvnw spring-boot:run
```

Runs on **http://localhost:8080**.

**2. Frontend:**

```bash
cd frontend
npm install
npm run dev
```

Runs on **http://localhost:5173** and proxies `/api/**` calls to the
backend on port 8080 automatically (configured in `frontend/vite.config.js`)
— so you don't need to change anything to get them talking to each other.

Open **http://localhost:5173** and log in with:

- Admin: `admin` / `admin123`
- Faculty: `faculty` / `faculty123`

See `frontend/README.md` for more detail (production build, deploying the
two apps on different origins, etc).

## What changed

- The old `backend/src/main/resources/static/` folder (plain HTML pages +
  jQuery-less vanilla JS files) has been removed — the backend is now a
  pure REST API.
- The new `frontend/` app is a from-scratch React rewrite that reproduces
  every screen and workflow of the original app (dashboard, faculty,
  departments, subjects, timetable, attendance, leave management,
  substitute allocation, reports, profile/change password, registration),
  using the exact same REST endpoints and auth headers
  (`X-User-Id` / `X-User-Role`) the backend already expects, so no backend
  code had to change.
