# NagrikSetu — System Architecture

## Overview

NagrikSetu is structured as a decoupled client-server web application:

- **Frontend (`frontend/`)**: Single-Page Application built with React, TypeScript, Vite, and Tailwind CSS. Implements the **Liquid Amethyst** design system with persistent Light (default) and Dark themes, a custom Three.js `ParticleWave` visual, Leaflet/OpenStreetMap geospatial views, Recharts analytics, and role-based Citizen & Administrator interfaces.
- **Backend (`backend/`)**: RESTful API built with FastAPI, Pydantic v2, SQLAlchemy 2.0, and Alembic. Enforces server-side JWT authentication, role-based access control (Citizen vs Administrator), file upload validation, explainable rule-based priority scoring, and an isolated AI image classification service interface.
- **Database**: PostgreSQL in production (with Alembic migrations). Supports SQLite locally when PostgreSQL is not installed, while keeping SQLAlchemy models and Alembic migrations PostgreSQL-compatible.

## Directory Structure

- `frontend/src/` — Components, pages, context, hooks, services, types, utils, styles
- `backend/app/` — `api/v1/`, `core/`, `database/`, `models/`, `schemas/`, `services/`, `ai/`, `utils/`
- `backend/migrations/` — Alembic schema migrations
- `backend/tests/` — Pytest API and service tests
