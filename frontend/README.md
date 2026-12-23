# Crew — Frontend

React frontend for the **Crew** AI-employees platform, built against the FastAPI backend in `../backend/`.

## Stack

React 19 · TypeScript · Vite · Tailwind CSS v4 · React Router 7 · TanStack Query 5 · Axios · React Hook Form + Zod · Framer Motion · Lucide React · Recharts

## Getting started

```bash
npm ci
cp .env.example .env   # point VITE_API_BASE_URL at your running backend
npm run dev
```

The app expects the backend at `http://localhost:8000/api/v1` by default (see `.env`). Start the FastAPI backend separately (`uvicorn main:app --reload`) before logging in — every page in this app calls the real API, there is no mock/demo data.

```bash
npm run build     # type-checks with tsc -b, then builds to dist/
npm run preview   # serve the production build locally
```

## Project structure

```
src/
  components/
    ui/          shared primitives (Button, Input, Card, Badge, Dialog, Select, Skeleton...)
    layout/      Sidebar, Topbar, DashboardLayout, AuthLayout
    common/      EmptyState, ErrorState, ConfirmDialog
  pages/         one file per route
  services/api/  one service per backend resource (AuthService, EmployeeService, ...)
  contexts/      AuthContext, ThemeContext, ToastContext
  hooks/         useAuth, useTheme, useToast
  routes/        ProtectedRoute, GuestRoute
  types/         TypeScript types mirroring the backend Pydantic schemas exactly
  constants/     status/action labels, nav config, env-driven constants
  lib/           cn(), date formatting helpers
```

## Auth

JWT bearer token, stored in `localStorage` and attached to every request by an Axios interceptor. A 401 response anywhere clears the session and redirects to `/auth/login`. The backend does not implement refresh tokens, so sessions simply expire after `expires_in_minutes` (24h by default) and the user logs in again.

## Pages implemented

Login · Register · Dashboard (stats + charts) · Build AI Employee · Employees (search/filter/sort/pagination, card & table views) · Employee Details · Activity Timeline · Settings · 404.
