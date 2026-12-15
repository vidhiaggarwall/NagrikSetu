# NagrikSetu

**Bridging Citizens. Building Better Cities.**

NagrikSetu is an AI-powered civic intelligence and urban problem-solving platform that connects citizens with municipal authorities through streamlined issue reporting, transparent tracking, interactive geospatial mapping, explainable priority scoring, and smart-city operations analytics.

## Tech Stack

- **Frontend:** React, TypeScript, Vite, Tailwind CSS, React Router, Lucide React, Recharts, Three.js, Leaflet (OpenStreetMap)
- **Backend:** Python, FastAPI, Pydantic, SQLAlchemy, Alembic
- **Database:** PostgreSQL (production) / SQLite (local development fallback)
- **Deployment (Free Tier Ready):** Vercel (Frontend), Render (Backend), Managed PostgreSQL (Neon / Supabase / Render Postgres)

## Project Structure

```
NagrikSetu/
├── frontend/          # React + TypeScript + Vite SPA
├── backend/           # FastAPI + SQLAlchemy + Alembic API
├── docs/              # Architecture, decisions, and progress logs
├── .gitignore
└── README.md
```

## Quick Start (Local Development)

### Backend

```bash
cd backend
python -m venv .venv
# Windows:
.venv\Scripts\activate
# macOS/Linux:
# source .venv/bin/activate
pip install -r requirements.txt
copy .env.example .env
uvicorn app.main:app --reload --port 8000
```

Health check: `http://localhost:8000/api/v1/health`

### Frontend

```bash
cd frontend
npm install
copy .env.example .env
npm run dev
```

Frontend runs at `http://localhost:5173`.
