# NagrikSetu — Security & AI Limitations

## Security Architecture & Assumptions

- **Password Hashing:** All passwords are hashed using `bcrypt` (12 rounds). Plaintext passwords are never stored or logged.
- **JWT Authentication:** Access tokens are signed with `HS256` using `JWT_SECRET_KEY` and expire after `ACCESS_TOKEN_EXPIRE_MINUTES` (default 60 minutes).
- **Role-Based Access Control (RBAC):**
  - Public registration (`POST /api/v1/auth/register`) strictly assigns `role="citizen"` and ignores any client-supplied role.
  - Administrative login (`POST /api/v1/auth/admin/login`) rejects non-admin accounts with HTTP 403.
  - All `/api/v1/admin/*` endpoints enforce `require_admin` server-side.
  - Citizen complaint endpoints enforce `complaint.citizen_id == current_user.id` server-side.
- **Public Map Privacy:** `/api/v1/public/complaints/map` strips all personal information (`citizen_id`, `email`, `phone`) and rounds coordinates to 3 decimal places (~110m radius).
- **File Uploads:** Uploaded images are verified using Pillow (`Image.open().verify()`) for real JPEG/PNG/WebP headers and bounded by `MAX_UPLOAD_SIZE_MB` (5 MB).
- **Error Handling:** Unhandled exceptions return a generic HTTP 500 JSON message without internal stack traces.

### Remaining Security Limitations (Free-Tier Scope)
- JWT tokens are stored in `localStorage` for cross-origin Vercel + Render compatibility; upgrading to `HttpOnly` SameSite cookies on a shared custom domain would further harden against XSS.
- Rate limiting should be added at the reverse proxy (Cloudflare / Render) or via Redis-backed middleware before high-traffic production launch.

---

## AI Image Classification Limitations

- **Advisory Only:** The AI classifier (`backend/app/ai/classifier.py`) suggests a likely civic category using a pretrained Vision Transformer (`google/vit-base-patch16-224` via Hugging Face Inference API) when `HF_API_TOKEN` is configured.
- **General-Purpose Pretraining:** `vit-base-patch16-224` is pretrained on ImageNet-1k rather than a dedicated municipal infrastructure dataset, so keyword mapping may misclassify ambiguous street photos.
- **Human-in-the-Loop:** Citizens always review, confirm, or manually select the final category. Predictions below the `0.35` confidence threshold are flagged as `uncertain`.
- **Honest Unconfigured State:** If `HF_API_TOKEN` is not set, the service returns `status="unconfigured"` with `confidence=null` and never fabricates scores.
