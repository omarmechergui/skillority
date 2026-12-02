# Campaign C3 — Authentication, Session & JWT Evidence

- **Execution Date:** 2026-12-02T15:00:23.739Z
- **Summary:** **23 PASS**, **0 PARTIAL**, **1 FAIL** (24 dynamic/hybrid IDs tested)

| ID | Vulnerability | Status | Endpoint | HTTP | Notes |
|---:|---|---|---|---:|---|
| 73 | Broken Authentication | **PASS** | `GET /api/auth/me` | 401 | Invalid token rejected |
| 74 | Brute Force Protection Weakness | **PASS** | `POST /api/auth/login` | 401 | RateLimit-Limit=20, Remaining=18 |
| 75 | Credential Stuffing Protection Weakness | **PASS** | `POST /api/auth/login` | 401 | RateLimit-Limit=20 |
| 76 | Password Spraying Protection Weakness | **PASS** | `POST /api/auth/login` | 401 | RateLimit-Limit=20 |
| 77 | Username / Account Enumeration | **PASS** | `/api/auth/login & /api/auth/forgot-password` | 200 | login=401, fpExist=200, fpNoExist=200 |
| 78 | Session Hijacking (FIND-09) | **FAIL** | `frontend/src/lib/auth.js & apiClient.js` | 200 | CONFIRMED FIND-09: skillority_token stored in localStorage alongside httpOnly cookies |
| 79 | Session Fixation | **PASS** | `POST /api/auth/login` | 200 | jti rotated=true |
| 81 | Session Puzzling | **PASS** | `POST /api/auth/onboarding/company` | 403 | status=403 |
| 82 | Session Expiration Weakness | **PASS** | `JWT accessToken exp claim` | 200 | ttlSec=900s |
| 86 | Cookie Injection | **PASS** | `GET /api/auth/me` | 401 | status=401 |
| 87 | Cookie Bomb | **PASS** | `GET /api/health` | 431 | status=431 |
| 88 | Missing HttpOnly Cookie Flag | **PASS** | `POST /api/auth/login` | 200 | HttpOnly=true |
| 90 | Missing / Weak SameSite Cookie Attribute | **PASS** | `POST /api/auth/login` | 200 | SameSite=Lax=true |
| 91 | Weak Password Policy | **PASS** | `POST /api/auth/signup/student` | 400 | status=400 |
| 92 | Password Reset Poisoning | **PASS** | `POST /api/auth/forgot-password` | 200 | status=200 |
| 94 | Password Reset Token Leakage | **PASS** | `POST /api/auth/forgot-password` | 200 | leakedInBody=false |
| 99 | Client-Side Authentication Bypass | **PASS** | `GET /api/wallet` | 401 | status=401 |
| 102 | JWT None Algorithm | **PASS** | `GET /api/auth/me` | 401 | status=401 |
| 103 | JWT Algorithm Confusion | **PASS** | `GET /api/auth/me` | 401 | status=401 |
| 105 | JWT Signature Verification Bypass | **PASS** | `GET /api/auth/me` | 401 | status=401 |
| 106 | JWT JWK/JKU Header Injection | **PASS** | `GET /api/auth/me` | 401 | status=401 |
| 107 | JWT Kid Injection | **PASS** | `GET /api/auth/me` | 401 | status=401 |
| 114 | Logout Session Invalidation Failure | **PASS** | `POST /api/auth/logout -> GET /api/auth/me` | 401 | logout=200, after=401 |
| 115 | Role Change / Deactivation Session Persistence | **PASS** | `PATCH /api/admin/users/6b10327971c4a3d72c2dfbe4/status -> GET /api/auth/me` | 403 | status=403 |

## Sanitized Evidence Details

### ID-73: Broken Authentication — **PASS**
- **Request:** `Malformed JWT`
- **Response HTTP 401:** `{"success":false,"error":{"code":"INVALID_TOKEN","message":"Invalid access token"}}`

### ID-74: Brute Force Protection Weakness — **PASS**
- **Request:** `Wrong password login attempt (check authLimiter headers)`
- **Response HTTP 401:** `{"success":false,"error":{"code":"INVALID_CREDENTIALS","message":"Invalid email or password combination"}}`

### ID-75: Credential Stuffing Protection Weakness — **PASS**
- **Request:** `Verified authLimiter (20/15m) + bcryptjs 12 rounds`
- **Response HTTP 401:** `{"success":false,"error":{"code":"INVALID_CREDENTIALS","message":"Invalid email or password combination"}}`

### ID-76: Password Spraying Protection Weakness — **PASS**
- **Request:** `IP-based authLimiter (20/15m) on /login`
- **Response HTTP 401:** `{"success":false,"error":{"code":"INVALID_CREDENTIALS","message":"Invalid email or password combination"}}`

### ID-77: Username / Account Enumeration — **PASS**
- **Request:** `Compare existing vs non-existing email responses`
- **Response HTTP 200:** `{"success":true,"message":"If an account exists with this email, a password reset link has been dispatched."}`

### ID-78: Session Hijacking (FIND-09) — **FAIL**
- **Request:** `Inspect frontend token storage + API Bearer acceptance`
- **Response HTTP 200:** `hasLocalStorageToken=true`

### ID-79: Session Fixation — **PASS**
- **Request:** `Compare JWT jti across signup & login`
- **Response HTTP 200:** `jti1!==jti2: true`

### ID-81: Session Puzzling — **PASS**
- **Request:** `Student token -> company onboarding`
- **Response HTTP 403:** `{"success":false,"error":{"code":"FORBIDDEN","message":"Access denied. Requires one of roles: [COMPANY]"}}`

### ID-82: Session Expiration Weakness — **PASS**
- **Request:** `Decode JWT payload exp - iat`
- **Response HTTP 200:** `ttlSec=900`

### ID-86: Cookie Injection — **PASS**
- **Request:** `Send forged accessToken cookie`
- **Response HTTP 401:** `{"success":false,"error":{"code":"INVALID_TOKEN","message":"Invalid access token"}}`

### ID-87: Cookie Bomb — **PASS**
- **Request:** `20KB Cookie header`
- **Response HTTP 431:** `HTTP 431`

### ID-88: Missing HttpOnly Cookie Flag — **PASS**
- **Request:** `Inspect Set-Cookie headers`
- **Response HTTP 200:** `refreshToken=[REDACTED_COOKIE]; Max-Age=604800; Path=/; Expires=Wed, 09 Dec 2026 15:00:16 GMT; HttpOnly; SameSite=Lax | accessToken=[REDACTED_COOKIE]; Max-Age=900; Path=/; Expires=Wed, 02 Dec 2026 15:15:16 GMT; HttpOnly; SameSite=Lax`

### ID-90: Missing / Weak SameSite Cookie Attribute — **PASS**
- **Request:** `Inspect Set-Cookie headers`
- **Response HTTP 200:** `refreshToken=[REDACTED_COOKIE]; Max-Age=604800; Path=/; Expires=Wed, 09 Dec 2026 15:00:16 GMT; HttpOnly; SameSite=Lax | accessToken=[REDACTED_COOKIE]; Max-Age=900; Path=/; Expires=Wed, 02 Dec 2026 15:15:16 GMT; HttpOnly; SameSite=Lax`

### ID-91: Weak Password Policy — **PASS**
- **Request:** `Submit password="123"`
- **Response HTTP 400:** `{"success":false,"error":{"code":"VALIDATION_ERROR","message":"Invalid request payload","details":[{"field":"password","message":"Password must be at least 8 characters"},{"field":"password","message":"Password must contain at least one uppercase letter"}]}}`

### ID-92: Password Reset Poisoning — **PASS**
- **Request:** `Send Host: evil.example.com`
- **Response HTTP 200:** `{"success":true,"message":"If an account exists with this email, a password reset link has been dispatched."}`

### ID-94: Password Reset Token Leakage — **PASS**
- **Request:** `Check response body for reset token`
- **Response HTTP 200:** `{"success":true,"message":"If an account exists with this email, a password reset link has been dispatched."}`

### ID-99: Client-Side Authentication Bypass — **PASS**
- **Request:** `Direct API call without token`
- **Response HTTP 401:** `{"success":false,"error":{"code":"UNAUTHORIZED","message":"Authentication credentials are required"}}`

### ID-102: JWT None Algorithm — **PASS**
- **Request:** `Send alg:none JWT`
- **Response HTTP 401:** `{"success":false,"error":{"code":"INVALID_TOKEN","message":"Invalid access token"}}`

### ID-103: JWT Algorithm Confusion — **PASS**
- **Request:** `Send alg:RS256 JWT`
- **Response HTTP 401:** `{"success":false,"error":{"code":"INVALID_TOKEN","message":"Invalid access token"}}`

### ID-105: JWT Signature Verification Bypass — **PASS**
- **Request:** `Modify JWT payload role=ADMIN keeping old sig`
- **Response HTTP 401:** `{"success":false,"error":{"code":"INVALID_TOKEN","message":"Invalid access token"}}`

### ID-106: JWT JWK/JKU Header Injection — **PASS**
- **Request:** `Send jku header JWT`
- **Response HTTP 401:** `{"success":false,"error":{"code":"INVALID_TOKEN","message":"Invalid access token"}}`

### ID-107: JWT Kid Injection — **PASS**
- **Request:** `Send kid path traversal JWT`
- **Response HTTP 401:** `{"success":false,"error":{"code":"INVALID_TOKEN","message":"Invalid access token"}}`

### ID-114: Logout Session Invalidation Failure — **PASS**
- **Request:** `Use previous accessToken after logout`
- **Response HTTP 401:** `{"success":false,"error":{"code":"SESSION_REVOKED","message":"Session has been invalidated. Please log in again."}}`

### ID-115: Role Change / Deactivation Session Persistence — **PASS**
- **Request:** `Deactivate user & reuse active JWT`
- **Response HTTP 403:** `{"success":false,"error":{"code":"ACCOUNT_DISABLED","message":"Your account has been deactivated or suspended"}}`

