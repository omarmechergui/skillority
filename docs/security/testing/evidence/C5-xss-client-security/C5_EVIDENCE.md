# Campaign C5 — XSS & Client-Side Security Evidence

- **Execution Date:** 2026-12-02T15:01:19.620Z
- **Summary:** **11 PASS**, **1 PARTIAL**, **0 FAIL** (12 dynamic IDs tested)

| ID | Vulnerability | Status | Endpoint | HTTP | Notes |
|---:|---|---|---|---:|---|
| 34 | Reflected XSS | **PASS** | `GET /student/learn?search=...` | 200 | status=200, unescaped=false |
| 35 | Stored XSS | **PASS** | `PATCH /api/profiles/me` | 400 | avatar=400, website=400 |
| 37 | Blind XSS | **PASS** | `POST /api/careers/opportunities/6b1031dc6431394fa1cfddf7/apply` | 400 | status=400 |
| 43 | Clickjacking | **PASS** | `GET http://127.0.0.1:3000/` | 200 | XFO=SAMEORIGIN |
| 55 | Cross-Frame Scripting | **PASS** | `GET http://127.0.0.1:3000/` | 200 | XFO=SAMEORIGIN |
| 56 | CSP Bypass / Missing CSP | **PARTIAL** | `GET http://127.0.0.1:3000/` | 200 | CSP present; script-src has unsafe-inline/unsafe-eval=true |
| 59 | Browser Cache / Referrer Sensitive Leakage | **PASS** | `GET http://127.0.0.1:3000/` | 200 | Referrer=strict-origin-when-cross-origin |
| 44 | CORS Misconfiguration | **PASS** | `GET /api/health` | 200 | ACAO=http://localhost:3000 |
| 57 | Same-Origin Policy (SOP) Bypass | **PASS** | `GET /api/health` | 200 | COOP=same-origin |
| 45 | Open Redirect | **PASS** | `PATCH /api/profiles/me` | 400 | status=400 |
| 49 | Cross-Site Script Inclusion (XSSI) | **PASS** | `GET /api/health` | 200 | nosniff=nosniff |
| 50 | XS-Leaks | **PASS** | `GET /api/health` | 200 | CORP=same-origin |

## Sanitized Evidence Details

### ID-34: Reflected XSS — **PASS**
- **Request:** `Send <script>alert(1)</script> in query`
- **Response HTTP 200:** `<!DOCTYPE html><html lang="en" class="__variable_fee4ca __variable_9f1075"><head><meta charSet="utf-8"/><meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=5"/><meta name="viewport" content="width=device-width, initial-scale=1"/><link rel="stylesheet" href="/_next/static/css/6c1cab018481cd73.css" data-precedence="next"/><link rel="preload" as="script" fetchPriority="low" href="/_next/static/chunks/webpack-dc4a75f2fd5`

### ID-35: Stored XSS — **PASS**
- **Request:** `Submit javascript: and data: URIs to avatar & website`
- **Response HTTP 400:** `{"success":false,"error":{"code":"VALIDATION_ERROR","message":"Invalid request payload","details":[{"field":"avatar","message":"Avatar must be a valid http:// or https:// URL"}]}}`

### ID-37: Blind XSS — **PASS**
- **Request:** `Submit javascript: portfolioUrl to recruiter view`
- **Response HTTP 400:** `{"success":false,"error":{"code":"VALIDATION_ERROR","message":"Invalid request payload","details":[{"field":"portfolioUrl","message":"Portfolio URL must be a valid http:// or https:// URL"}]}}`

### ID-43: Clickjacking — **PASS**
- **Request:** `Inspect X-Frame-Options & CSP frame-ancestors`
- **Response HTTP 200:** `XFO=SAMEORIGIN`

### ID-55: Cross-Frame Scripting — **PASS**
- **Request:** `Inspect framing headers`
- **Response HTTP 200:** `XFO=SAMEORIGIN`

### ID-56: CSP Bypass / Missing CSP — **PARTIAL**
- **Request:** `Inspect Content-Security-Policy script-src`
- **Response HTTP 200:** `default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' data:; connect-src 'self' http://localhost:5000 http://127.0.0.1:5000 http://localhost:5000; frame-ancestors 'self'; base-uri 'self'; form-action 'self'; object-src 'none'`

### ID-59: Browser Cache / Referrer Sensitive Leakage — **PASS**
- **Request:** `Inspect Referrer-Policy & X-Content-Type-Options`
- **Response HTTP 200:** `Referrer=strict-origin-when-cross-origin, nosniff=nosniff`

### ID-44: CORS Misconfiguration — **PASS**
- **Request:** `Send Origin: https://evil.example.com`
- **Response HTTP 200:** `ACAO=http://localhost:3000`

### ID-57: Same-Origin Policy (SOP) Bypass — **PASS**
- **Request:** `Verify CORS + COOP`
- **Response HTTP 200:** `ACAO=http://localhost:3000, COOP=same-origin`

### ID-45: Open Redirect — **PASS**
- **Request:** `Submit protocol-relative //evil.example.com`
- **Response HTTP 400:** `{"success":false,"error":{"code":"VALIDATION_ERROR","message":"Invalid request payload","details":[{"field":"website","message":"Field(s) 'website' not allowed for role STUDENT"}]}}`

### ID-49: Cross-Site Script Inclusion (XSSI) — **PASS**
- **Request:** `Verify X-Content-Type-Options: nosniff on JSON API`
- **Response HTTP 200:** `nosniff=nosniff`

### ID-50: XS-Leaks — **PASS**
- **Request:** `Verify Cross-Origin-Resource-Policy: same-origin`
- **Response HTTP 200:** `CORP=same-origin`

