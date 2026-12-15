# NagrikSetu — Technical Decisions

1. **Tailwind CSS v4 (`@tailwindcss/vite`)**: Chosen for zero-config Vite integration and clean CSS custom property theming for Liquid Amethyst Light and Dark modes.
2. **PyJWT + bcrypt directly**: Chosen over `passlib` for Python 3.15 compatibility and explicit, minimal cryptographic dependencies.
3. **psycopg (v3) binary**: Chosen for PostgreSQL connectivity on Python 3.15, with SQLite fallback for local development when no local PostgreSQL server is running.
4. **Three.js directly**: Used without React Three Fiber / Drei as required by the specification, ensuring full control over `BufferGeometry`, `BufferAttribute`, `THREE.Points`, disposal, and reduced-motion/WebGL fallbacks.
5. **Free-Tier Deployment Architecture**: Designed for Vercel (static Vite SPA) + Render (FastAPI web service) + managed PostgreSQL (Neon / Supabase / Render Postgres).
