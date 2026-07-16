# FacultyHub — React + Vite Frontend

This is a full rewrite of the original vanilla HTML/CSS/JS frontend as a
React 18 + Vite single-page app. It talks to the existing Spring Boot
backend (`faculty-management/`) over the same REST API — no backend
endpoints changed.

## Prerequisites

- Node.js 18+ and npm
- The Spring Boot backend running on port 8080 (see the backend's own
  README/HELP.md for setup — it needs a MySQL database configured in
  `application.properties`)

## Setup

```bash
cd frontend          # this folder
npm install
npm run dev
```

The app runs at **http://localhost:5173**. In development, Vite proxies any
request to `/api/**` to `http://localhost:8080` (see `vite.config.js`), so
the React app can just call `fetch('/api/...')` exactly like the original
static frontend did — no CORS setup needed for local dev.

Login with the same demo credentials as before:

- Admin: `admin` / `admin123`
- Faculty: `faculty` / `faculty123`

## Building for production

```bash
npm run build
```

This outputs static files to `dist/`. You can serve them with any static
file server, or drop them into the Spring Boot app's
`src/main/resources/static` folder if you want the backend to serve the
built frontend from the same origin (in that case you don't need the dev
proxy or `VITE_API_BASE_URL` — relative `/api/...` calls just work).

If instead you deploy the frontend on a **different origin** than the
backend, set `VITE_API_BASE_URL` (see `.env.example`) to the backend's full
URL, e.g. `https://api.example.com`. The backend's `WebConfig` already
allows CORS from any origin for `/api/**`.

## Project structure

```
src/
  api/client.js          Central fetch wrapper (auth headers, error handling)
  context/                React context providers (auth, toasts)
  components/             Layout, Modal, NotificationBell, ProtectedRoute
  pages/                  One component per screen (Login, Dashboard, Faculty, ...)
  utils/format.js         Date/time/badge/CSV helpers
```

## Notes on parity with the original app

- Same REST endpoints, same request/response shapes, same
  `X-User-Id` / `X-User-Role` auth headers the backend's
  `RoleSecurityInterceptor` expects.
- Same role-based navigation and page access rules (faculty vs admin).
- Same demo login flow, notifications dropdown, CRUD screens for Faculty,
  Departments, Subjects, Timetable, Attendance, Leave requests, Substitute
  allocation, Reports (CSV export) and Profile (incl. change password).
