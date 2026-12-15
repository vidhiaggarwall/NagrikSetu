# NagrikSetu — Project Progress

## Phase 00 — Project Initialisation
- **Status:** Completed
- **Summary:**
  - Inspected workspace and verified Node.js v24, npm 12, Python 3.15, and Git.
  - Initialised Git repository and configured `.gitignore`.
  - Scaffolded `frontend/` with Vite + React + TypeScript + Tailwind CSS v4 + Three.js, Leaflet, Recharts, React Router, and Lucide React.
  - Scaffolded `backend/` with Python venv, FastAPI, Pydantic Settings, SQLAlchemy, Alembic, PyJWT, bcrypt, Pillow, and pytest.
  - Added environment templates (`frontend/.env.example`, `backend/.env.example`) and `/api/v1/health` + `/health` endpoints.
  - Verified frontend build (`npm run build`) and backend health endpoint.

## Phase 01 — Design System (Liquid Amethyst)
- **Status:** Completed
- **Summary:**
  - Defined Light Mode (pearl-lavender & metallic-lilac) and Dark Mode (luminous violet-purple) CSS custom properties in `frontend/src/styles/tokens.css`.
  - Implemented `ThemeProvider` with `localStorage` persistence and FOUC prevention in `index.html`.
  - Built reusable UI primitives in `frontend/src/components/common/` (`Button`, `Card`, `Badge`, `Input`, `Select`, `Textarea`, `Modal`, `Spinner`, `EmptyState`, `ThemeToggle`).
  - Verified TypeScript and Vite production build (`npm run build`).

## Phase 04 & Phase 05 — Backend, Database & Authentication
- **Status:** Completed
- **Summary:**
  - Created SQLAlchemy 2.0 ORM models (`User`, `Department`, `Complaint`, `ComplaintAssignment`, `ComplaintUpdate`, `PriorityHistory`, `Notification`).
  - Configured Alembic migrations (`backend/migrations/`) and generated/applied initial schema migration.
  - Added idempotent seeding for the 5 core municipal departments and bootstrap administrator provisioning.
  - Implemented `bcrypt` password hashing, `PyJWT` authentication, role-based dependencies (`get_current_user`, `require_admin`), and `/api/v1/auth/*` endpoints.
  - Built frontend `AuthContext`, `ProtectedRoute`, `LoginPage`, `RegisterPage`, `AdminLoginPage`, `ForgotPasswordPage`, and `ProfilePage`.
  - Verified with `pytest` (4 passed) and `npm run build`.

## Phase 06 & Phase 07 — Citizen Dashboard, Complaint Reporting & Tracking
- **Status:** Completed
- **Summary:**
  - Implemented explainable rule-based priority scoring (`priority_service.py`) and Pillow-verified image upload validation (`file_upload.py`).
  - Built `/api/v1/complaints/*` (submit, my summary, paginated list, detail with strict ownership enforcement) and `/api/v1/notifications/*`.
  - Built `CitizenDashboardPage`, `ReportComplaintPage`, `MyComplaintsPage`, `ComplaintDetailPage`, `StatusTimeline`, and `NotificationsPage`.
  - Verified with `pytest` (5 passed) and `npm run build`.

## Phase 08 — Interactive City Map
- **Status:** Completed
- **Summary:**
  - Created privacy-aware `/api/v1/public/complaints/map` (rounded coordinates, no PII) and `/api/v1/public/stats`.
  - Built reusable `CityMap` component using Leaflet & OpenStreetMap with priority colour markers and popups.
  - Built `CityMapPage` with category, status, priority, timeframe, and location search filters + detail panel.
  - Verified with `pytest` (6 passed) and `npm run build`.

## Phase 09 — Admin Command Centre
- **Status:** Completed
- **Summary:**
  - Built `/api/v1/admin/*` endpoints (`overview`, `complaints`, `assign`, `status`, `priority-override`, `departments`, `users`) protected by `require_admin`.
  - Built `AdminDashboardPage`, `AdminComplaintsPage`, `AdminDepartmentsPage`, `AdminMapPage`, and `AdminUsersPage`.
  - Verified RBAC enforcement and full admin lifecycle with `pytest` (7 passed) and `npm run build`.

## Phase 10 & Phase 11 — AI Issue Detection, Prioritisation & Analytics
- **Status:** Completed
- **Summary:**
  - Built isolated AI vision classification service (`backend/app/ai/classifier.py`) and `/api/v1/ai/classify-image` with Pillow preprocessing, uncertainty threshold, and honest `unconfigured` / `unavailable` handling (no fabricated scores).
  - Integrated AI photo analysis into `ReportComplaintPage.tsx` while keeping manual category selection always available.
  - Built database-backed `/api/v1/admin/analytics` and `AdminAnalyticsPage.tsx` with Recharts visualisations and filters.
  - Verified with `pytest` (10 passed) and `npm run build`.

## Phase 12 & Phase 13 — Complete Integration, Testing & Free Deployment Setup
- **Status:** Completed
- **Summary:**
  - Connected `LandingPage` civic stats to live `/api/v1/public/stats` endpoint.
  - Configured Vite chunk splitting (`three`, `recharts`, `leaflet`) for fast production loads.
  - Added free-tier deployment configurations: `frontend/vercel.json`, `render.yaml`, `docker-compose.yml`, `docs/DEPLOYMENT.md`, and `docs/SECURITY_AND_AI_NOTES.md`.
  - Verified full backend suite (`pytest -v`: 10/10 passed), frontend lint (`npm run lint`: 0 errors), and frontend production build (`npm run build`: clean).

## Phase 03 — Landing Page and Three.js Particle System
- **Status:** Completed
- **Summary:**
  - Built `ParticleWave` (`frontend/src/components/landing/ParticleWave.tsx`) directly with Three.js (`BufferGeometry`, `BufferAttribute`, `THREE.Points`, custom `ShaderMaterial`, `ResizeObserver`, `prefers-reduced-motion`, WebGL fallback, dynamic theme palette updates, and full GPU disposal).
  - Created `CitySkyline` vector composition layered behind the right-aligned particle wave.
  - Built `LandingPage` with 45% left content / 55% right 3D visual hero, platform metrics, How It Works, AI civic intelligence overview, platform features, and CTA.
  - Verified TypeScript and Vite production build (`npm run build`).

## Phase 04 & Phase 05 — Backend, Database & Authentication
- **Status:** Completed
- **Summary:**
  - Created SQLAlchemy 2.0 ORM models (`User`, `Department`, `Complaint`, `ComplaintAssignment`, `ComplaintUpdate`, `PriorityHistory`, `Notification`).
  - Configured Alembic migrations (`backend/migrations/`) and generated/applied initial schema migration.
  - Added idempotent seeding for the 5 core municipal departments and bootstrap administrator provisioning.
  - Implemented `bcrypt` password hashing, `PyJWT` authentication, role-based dependencies (`get_current_user`, `require_admin`), and `/api/v1/auth/*` endpoints.
  - Built frontend `AuthContext`, `ProtectedRoute`, `LoginPage`, `RegisterPage`, `AdminLoginPage`, `ForgotPasswordPage`, and `ProfilePage`.
  - Verified with `pytest` (4 passed) and `npm run build`.

## Phase 06 & Phase 07 — Citizen Dashboard, Complaint Reporting & Tracking
- **Status:** Completed
- **Summary:**
  - Implemented explainable rule-based priority scoring (`priority_service.py`) and Pillow-verified image upload validation (`file_upload.py`).
  - Built `/api/v1/complaints/*` (submit, my summary, paginated list, detail with strict ownership enforcement) and `/api/v1/notifications/*`.
  - Built `CitizenDashboardPage`, `ReportComplaintPage`, `MyComplaintsPage`, `ComplaintDetailPage`, `StatusTimeline`, and `NotificationsPage`.
  - Verified with `pytest` (5 passed) and `npm run build`.

## Phase 08 — Interactive City Map
- **Status:** Completed
- **Summary:**
  - Created privacy-aware `/api/v1/public/complaints/map` (rounded coordinates, no PII) and `/api/v1/public/stats`.
  - Built reusable `CityMap` component using Leaflet & OpenStreetMap with priority colour markers and popups.
  - Built `CityMapPage` with category, status, priority, timeframe, and location search filters + detail panel.
  - Verified with `pytest` (6 passed) and `npm run build`.

## Phase 09 — Admin Command Centre
- **Status:** Completed
- **Summary:**
  - Built `/api/v1/admin/*` endpoints (`overview`, `complaints`, `assign`, `status`, `priority-override`, `departments`, `users`) protected by `require_admin`.
  - Built `AdminDashboardPage`, `AdminComplaintsPage`, `AdminDepartmentsPage`, `AdminMapPage`, and `AdminUsersPage`.
  - Verified RBAC enforcement and full admin lifecycle with `pytest` (7 passed) and `npm run build`.

## Phase 10 & Phase 11 — AI Issue Detection, Prioritisation & Analytics
- **Status:** Completed
- **Summary:**
  - Built isolated AI vision classification service (`backend/app/ai/classifier.py`) and `/api/v1/ai/classify-image` with Pillow preprocessing, uncertainty threshold, and honest `unconfigured` / `unavailable` handling (no fabricated scores).
  - Integrated AI photo analysis into `ReportComplaintPage.tsx` while keeping manual category selection always available.
  - Built database-backed `/api/v1/admin/analytics` and `AdminAnalyticsPage.tsx` with Recharts visualisations and filters.
  - Verified with `pytest` (10 passed) and `npm run build`.

## Phase 12 & Phase 13 — Complete Integration, Testing & Free Deployment Setup
- **Status:** Completed
- **Summary:**
  - Connected `LandingPage` civic stats to live `/api/v1/public/stats` endpoint.
  - Configured Vite chunk splitting (`three`, `recharts`, `leaflet`) for fast production loads.
  - Added free-tier deployment configurations: `frontend/vercel.json`, `render.yaml`, `docker-compose.yml`, `docs/DEPLOYMENT.md`, and `docs/SECURITY_AND_AI_NOTES.md`.
  - Verified full backend suite (`pytest -v`: 10/10 passed), frontend lint (`npm run lint`: 0 errors), and frontend production build (`npm run build`: clean).

## Phase 02 — Shared Components and Navigation
- **Status:** Completed
- **Summary:**
  - Created `BrandLogo`, `PublicNavbar` (with Moon/Sun `ThemeToggle` immediately to the left of Sign In), `Footer`, `DashboardSidebar` (Citizen & Admin roles), `PublicLayout`, and `DashboardLayout`.
  - Configured React Router with all public, citizen, and admin routes and responsive mobile navigation drawers.
  - Verified TypeScript and Vite production build (`npm run build`).

## Phase 04 & Phase 05 — Backend, Database & Authentication
- **Status:** Completed
- **Summary:**
  - Created SQLAlchemy 2.0 ORM models (`User`, `Department`, `Complaint`, `ComplaintAssignment`, `ComplaintUpdate`, `PriorityHistory`, `Notification`).
  - Configured Alembic migrations (`backend/migrations/`) and generated/applied initial schema migration.
  - Added idempotent seeding for the 5 core municipal departments and bootstrap administrator provisioning.
  - Implemented `bcrypt` password hashing, `PyJWT` authentication, role-based dependencies (`get_current_user`, `require_admin`), and `/api/v1/auth/*` endpoints.
  - Built frontend `AuthContext`, `ProtectedRoute`, `LoginPage`, `RegisterPage`, `AdminLoginPage`, `ForgotPasswordPage`, and `ProfilePage`.
  - Verified with `pytest` (4 passed) and `npm run build`.

## Phase 06 & Phase 07 — Citizen Dashboard, Complaint Reporting & Tracking
- **Status:** Completed
- **Summary:**
  - Implemented explainable rule-based priority scoring (`priority_service.py`) and Pillow-verified image upload validation (`file_upload.py`).
  - Built `/api/v1/complaints/*` (submit, my summary, paginated list, detail with strict ownership enforcement) and `/api/v1/notifications/*`.
  - Built `CitizenDashboardPage`, `ReportComplaintPage`, `MyComplaintsPage`, `ComplaintDetailPage`, `StatusTimeline`, and `NotificationsPage`.
  - Verified with `pytest` (5 passed) and `npm run build`.

## Phase 08 — Interactive City Map
- **Status:** Completed
- **Summary:**
  - Created privacy-aware `/api/v1/public/complaints/map` (rounded coordinates, no PII) and `/api/v1/public/stats`.
  - Built reusable `CityMap` component using Leaflet & OpenStreetMap with priority colour markers and popups.
  - Built `CityMapPage` with category, status, priority, timeframe, and location search filters + detail panel.
  - Verified with `pytest` (6 passed) and `npm run build`.

## Phase 09 — Admin Command Centre
- **Status:** Completed
- **Summary:**
  - Built `/api/v1/admin/*` endpoints (`overview`, `complaints`, `assign`, `status`, `priority-override`, `departments`, `users`) protected by `require_admin`.
  - Built `AdminDashboardPage`, `AdminComplaintsPage`, `AdminDepartmentsPage`, `AdminMapPage`, and `AdminUsersPage`.
  - Verified RBAC enforcement and full admin lifecycle with `pytest` (7 passed) and `npm run build`.

## Phase 10 & Phase 11 — AI Issue Detection, Prioritisation & Analytics
- **Status:** Completed
- **Summary:**
  - Built isolated AI vision classification service (`backend/app/ai/classifier.py`) and `/api/v1/ai/classify-image` with Pillow preprocessing, uncertainty threshold, and honest `unconfigured` / `unavailable` handling (no fabricated scores).
  - Integrated AI photo analysis into `ReportComplaintPage.tsx` while keeping manual category selection always available.
  - Built database-backed `/api/v1/admin/analytics` and `AdminAnalyticsPage.tsx` with Recharts visualisations and filters.
  - Verified with `pytest` (10 passed) and `npm run build`.

## Phase 12 & Phase 13 — Complete Integration, Testing & Free Deployment Setup
- **Status:** Completed
- **Summary:**
  - Connected `LandingPage` civic stats to live `/api/v1/public/stats` endpoint.
  - Configured Vite chunk splitting (`three`, `recharts`, `leaflet`) for fast production loads.
  - Added free-tier deployment configurations: `frontend/vercel.json`, `render.yaml`, `docker-compose.yml`, `docs/DEPLOYMENT.md`, and `docs/SECURITY_AND_AI_NOTES.md`.
  - Verified full backend suite (`pytest -v`: 10/10 passed), frontend lint (`npm run lint`: 0 errors), and frontend production build (`npm run build`: clean).

## Phase 03 — Landing Page and Three.js Particle System
- **Status:** Completed
- **Summary:**
  - Built `ParticleWave` (`frontend/src/components/landing/ParticleWave.tsx`) directly with Three.js (`BufferGeometry`, `BufferAttribute`, `THREE.Points`, custom `ShaderMaterial`, `ResizeObserver`, `prefers-reduced-motion`, WebGL fallback, dynamic theme palette updates, and full GPU disposal).
  - Created `CitySkyline` vector composition layered behind the right-aligned particle wave.
  - Built `LandingPage` with 45% left content / 55% right 3D visual hero, platform metrics, How It Works, AI civic intelligence overview, platform features, and CTA.
  - Verified TypeScript and Vite production build (`npm run build`).

## Phase 04 & Phase 05 — Backend, Database & Authentication
- **Status:** Completed
- **Summary:**
  - Created SQLAlchemy 2.0 ORM models (`User`, `Department`, `Complaint`, `ComplaintAssignment`, `ComplaintUpdate`, `PriorityHistory`, `Notification`).
  - Configured Alembic migrations (`backend/migrations/`) and generated/applied initial schema migration.
  - Added idempotent seeding for the 5 core municipal departments and bootstrap administrator provisioning.
  - Implemented `bcrypt` password hashing, `PyJWT` authentication, role-based dependencies (`get_current_user`, `require_admin`), and `/api/v1/auth/*` endpoints.
  - Built frontend `AuthContext`, `ProtectedRoute`, `LoginPage`, `RegisterPage`, `AdminLoginPage`, `ForgotPasswordPage`, and `ProfilePage`.
  - Verified with `pytest` (4 passed) and `npm run build`.

## Phase 06 & Phase 07 — Citizen Dashboard, Complaint Reporting & Tracking
- **Status:** Completed
- **Summary:**
  - Implemented explainable rule-based priority scoring (`priority_service.py`) and Pillow-verified image upload validation (`file_upload.py`).
  - Built `/api/v1/complaints/*` (submit, my summary, paginated list, detail with strict ownership enforcement) and `/api/v1/notifications/*`.
  - Built `CitizenDashboardPage`, `ReportComplaintPage`, `MyComplaintsPage`, `ComplaintDetailPage`, `StatusTimeline`, and `NotificationsPage`.
  - Verified with `pytest` (5 passed) and `npm run build`.

## Phase 08 — Interactive City Map
- **Status:** Completed
- **Summary:**
  - Created privacy-aware `/api/v1/public/complaints/map` (rounded coordinates, no PII) and `/api/v1/public/stats`.
  - Built reusable `CityMap` component using Leaflet & OpenStreetMap with priority colour markers and popups.
  - Built `CityMapPage` with category, status, priority, timeframe, and location search filters + detail panel.
  - Verified with `pytest` (6 passed) and `npm run build`.

## Phase 09 — Admin Command Centre
- **Status:** Completed
- **Summary:**
  - Built `/api/v1/admin/*` endpoints (`overview`, `complaints`, `assign`, `status`, `priority-override`, `departments`, `users`) protected by `require_admin`.
  - Built `AdminDashboardPage`, `AdminComplaintsPage`, `AdminDepartmentsPage`, `AdminMapPage`, and `AdminUsersPage`.
  - Verified RBAC enforcement and full admin lifecycle with `pytest` (7 passed) and `npm run build`.

## Phase 10 & Phase 11 — AI Issue Detection, Prioritisation & Analytics
- **Status:** Completed
- **Summary:**
  - Built isolated AI vision classification service (`backend/app/ai/classifier.py`) and `/api/v1/ai/classify-image` with Pillow preprocessing, uncertainty threshold, and honest `unconfigured` / `unavailable` handling (no fabricated scores).
  - Integrated AI photo analysis into `ReportComplaintPage.tsx` while keeping manual category selection always available.
  - Built database-backed `/api/v1/admin/analytics` and `AdminAnalyticsPage.tsx` with Recharts visualisations and filters.
  - Verified with `pytest` (10 passed) and `npm run build`.

## Phase 12 & Phase 13 — Complete Integration, Testing & Free Deployment Setup
- **Status:** Completed
- **Summary:**
  - Connected `LandingPage` civic stats to live `/api/v1/public/stats` endpoint.
  - Configured Vite chunk splitting (`three`, `recharts`, `leaflet`) for fast production loads.
  - Added free-tier deployment configurations: `frontend/vercel.json`, `render.yaml`, `docker-compose.yml`, `docs/DEPLOYMENT.md`, and `docs/SECURITY_AND_AI_NOTES.md`.
  - Verified full backend suite (`pytest -v`: 10/10 passed), frontend lint (`npm run lint`: 0 errors), and frontend production build (`npm run build`: clean).
