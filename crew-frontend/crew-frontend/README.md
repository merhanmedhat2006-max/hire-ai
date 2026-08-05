# Crew — Frontend

Production React frontend for the **Crew** AI-employees platform, built against the FastAPI backend in `backend/`.

## Stack

React 19 · TypeScript · Vite · Tailwind CSS v4 · React Router 7 · TanStack Query 5 · Axios · React Hook Form + Zod · Framer Motion · Lucide React · Recharts

## Getting started

```bash
npm install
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

## Known gaps vs. the original spec — by backend design, not omission

This backend does not model a few things the design brief mentions. Rather than fabricate endpoints or fake data, these are left honestly unimplemented (see the note in the Settings page):

- **No "Company" entity** — only a single `User` model exists. "Register Company" is really just a personal account (`full_name` + `email` + `password`).
- **No password-change or delete-account endpoints.**
- **No API Keys endpoints.**
- **No refresh-token endpoint** — only a single long-lived access token.
- **No per-employee performance metrics endpoint** — Employee Details shows the real fields the API returns (spec, status, timestamps) instead of invented charts.

If any of these get added to the backend, the corresponding service in `src/services/api/` is the only place that needs a new method — the pages are already structured to receive it.

## Design

The Lovable reference (`https://crew-ai-engineers.lovable.app`) is a client-rendered SPA, so its compiled styles weren't fetchable — only the marketing copy was. The UI here follows the design language that copy describes (dark/light, glassmorphism, enterprise SaaS, RTL Arabic) rather than a pixel-exact trace of unseen CSS.
