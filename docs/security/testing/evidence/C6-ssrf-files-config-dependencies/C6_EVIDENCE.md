# Campaign C6 — SSRF, Files, Config & Supply Chain Evidence

| ID | Vulnerability | Status | Endpoint | HTTP | Notes |
|---:|---|---|---|---:|---|
| 119 | Path Traversal | **PASS** | `GET /api/courses/../../.env` | 404 | Returns 404 |
| 160 | Security Misconfiguration | **PASS** | `Ports 3000 & 5000` | 200 | Helmet + Next.js headers active, X-Powered-By removed |
| 161 | Directory Listing | **PASS** | `GET / (5000)` | 404 | No directory index |
| 162 | Sensitive Data Exposure | **PASS** | `GET /api/courses?limit=1` | 200 | passwordHash=false |
| 163 | Exposed .git Repository | **PASS** | `/.git/HEAD (3000 & 5000)` | 404 | 5000=404, 3000=404 |
| 164 | Exposed .env Files | **PASS** | `/.env (3000 & 5000)` | 404 | 5000=404, 3000=404 |
| 165 | Backup File Exposure | **PASS** | `GET /backup.sql` | 404 | Returns 404 |
| 166 | Debug / Admin Interface Exposure | **PASS** | `GET /api/admin/users` | 401 | Protected by requireAuth + requireRole(ADMIN) |
| 168 | Source Code Disclosure | **PASS** | `GET /src/app.js` | 404 | Returns 404 |
| 171 | Swagger / OpenAPI Exposure | **PASS** | `/api-docs & /swagger.json` | 404 | No Swagger mounted |
| 200 | Vulnerable Components / Supply Chain (FIND-08) | **PARTIAL** | `pnpm-lock.yaml & pnpm audit` | 0 | httpTarball=false; pnpm audit: 1 Critical (cross-spawn@7.0.6 dev/eslint), 1 High (zod@3.25.76 dev/eslint-config-next) |
