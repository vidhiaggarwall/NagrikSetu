# NagrikSetu — Production Free-Tier Deployment Guide

NagrikSetu is engineered to deploy at **$0/month** using **Neon/Supabase** (PostgreSQL), **Render** (FastAPI Backend), and **Vercel** (React + Vite Frontend).

---

## Pre-Deployment Checklist

1. **Generate a 64-character `JWT_SECRET_KEY`** locally:
   ```powershell
   python -c "import secrets; print(secrets.token_hex(32))"
   ```
2. **Choose a strong Administrator password** (minimum 8 characters, with uppercase, lowercase, and a digit).
3. **Get a free Gemini Vision API key** at [aistudio.google.com/apikey](https://aistudio.google.com/apikey) (no credit card required).

---

## Step 1 — Push Code to GitHub

Ensure `.env` files are **never** committed (`.gitignore` already excludes them), then push:

```powershell
git remote add origin https://github.com/<your-username>/NagrikSetu.git
git push -u origin master
```

---

## Step 2 — Managed PostgreSQL (Neon / Supabase Free Tier)

1. Create a free PostgreSQL project on [neon.tech](https://neon.tech) or [supabase.com](https://supabase.com).
2. Copy the connection string (`DATABASE_URL`), e.g.:
   `postgresql://user:password@ep-xxx.region.aws.neon.tech/neondb?sslmode=require`

---

## Step 3 — Deploy Backend on Render (Free Web Service)

1. Go to [render.com](https://render.com) → **New → Web Service** and connect your GitHub repo.
2. Configure:
   - **Root Directory:** `backend`
   - **Runtime:** `Python 3`
   - **Build Command:** `pip install -r requirements.txt`
   - **Start Command:** `alembic upgrade head && uvicorn app.main:app --host 0.0.0.0 --port $PORT`
   - **Health Check Path:** `/api/v1/health`
   - **Instance Type:** `Free`
3. Add **Environment Variables**:
   - `APP_ENV` = `production`
   - `DEBUG` = `false`
   - `DATABASE_URL` = *(your Neon/Supabase Postgres URL)*
   - `JWT_SECRET_KEY` = *(your 64-char random hex string from Pre-Deployment)*
   - `RATE_LIMIT_ENABLED` = `true`
   - `ADMIN_BOOTSTRAP_EMAIL` = `admin@yourdomain.org`
   - `ADMIN_BOOTSTRAP_PASSWORD` = *(your strong admin password)*
   - `GEMINI_API_KEY` = *(your free Google AI Studio key)*
   - `GEMINI_MODEL_ID` = `gemini-3.5-flash-lite`
   - `CORS_ORIGINS` = `http://localhost:5173` *(update in Step 5)*
4. Deploy and verify `https://<your-render-service>.onrender.com/api/v1/health` returns `{"status": "ok", ...}`.

---

## Step 4 — Deploy Frontend on Vercel (Free Hobby Tier)

1. Go to [vercel.com](https://vercel.com) → **Add New → Project** and import your GitHub repo.
2. Configure:
   - **Root Directory:** `frontend` *(Vercel uses `frontend/vercel.json` for SPA routing)*
   - **Framework Preset:** `Vite`
3. Add **Environment Variable**:
   - `VITE_API_BASE_URL` = `https://<your-render-service>.onrender.com/api/v1`
4. Deploy and copy your live Vercel URL (e.g., `https://nagriksetu.vercel.app`).

---

## Step 5 — Lock Down CORS & Verify Production

1. In **Render → Environment Variables**, update:
   ```env
   CORS_ORIGINS=https://nagriksetu.vercel.app
   ```
   *(Never use `*` in production — `validate_production_security()` will block startup if `*` is set.)*
2. Wait for Render to redeploy (~1 min), then verify on your live Vercel URL:
   - Citizen registration (`/register`) enforces strong passwords.
   - Admin login (`/admin/login`) works with `ADMIN_BOOTSTRAP_EMAIL` / `ADMIN_BOOTSTRAP_PASSWORD`.
   - `/report` AI classification works via `gemini-3.5-flash-lite`.
   - `/map` and `/track` work without exposing PII.
   - `/docs` returns `404` (Swagger disabled in production).

---

## Free-Tier Operational Notes

- **Cold Starts:** Render Free Web Services sleep after 15 minutes of inactivity (~30–50s wake-up on the first request).
- **Uploaded Images:** Free Render containers have an ephemeral local filesystem (`backend/uploads/` resets on redeploy/restart). For permanent image retention later, swap `save` in `backend/app/utils/file_upload.py` to Cloudinary/S3.
