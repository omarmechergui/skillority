# Campaign C7 — HTTP, Infrastructure & Crypto Evidence

- **Infrastructure Note:** IDs `144, 147, 148, 149, 151, 198` are `CONDITIONAL` / `BLOCKED` locally (no reverse proxy/CDN/TLS terminator in repo).
- **Staging Note:** IDs `89, 152, 197, 199` require HTTPS/CDN staging.

| ID | Vulnerability | Status | Endpoint | HTTP | Notes |
|---:|---|---|---|---:|---|
| 154 | Rate Limit Bypass (X-Forwarded-For) | **PARTIAL** | `POST /api/auth/login` | 401 | trust proxy: 1 in app.js#L22; XFF 198.51.100.10 rem=19, XFF 198.51.100.11 rem=19 (bypassable if exposed directly without reverse proxy overwriting X-Forwarded-For) |
| 189 | Missing Rate Limits | **PASS** | `GET /api/health` | 200 | RateLimit-Limit=300, Remaining=244 |
