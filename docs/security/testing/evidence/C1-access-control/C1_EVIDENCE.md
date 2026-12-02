# Campaign C1 — Access Control & Authorization Evidence (IDs 60–72)

- **Execution Date:** 2026-12-02T14:57:54.071Z
- **Target:** `http://127.0.0.1:5000/api`
- **Summary:** **12 PASS**, **1 FAIL** (13 IDs tested)

| ID | Vulnerability | Status | Role | Endpoint | HTTP | Expected | Notes |
|---:|---|---|---|---|---:|---|---|
| 60 | Broken Access Control | **PASS** | Unauthenticated | `GET /api/admin/users` | 401 | 401 UNAUTHORIZED | Unauthenticated access rejected |
| 61 | Insecure Direct Object Reference (IDOR) | **PASS** | STUDENT (B) | `POST /api/careers/applications/6b1031de6431394fa1cfddf8/withdraw` | 403 | 403/404 | Cross-student application withdraw blocked |
| 62 | Broken Object Level Authorization (BOLA) | **PASS** | COMPANY (B) | `/api/careers/opportunities/6b1031dc6431394fa1cfddf7 & /applications/6b1031de6431394fa1cfddf8` | 403 | 403 FORBIDDEN on both | PATCH opp=403, GET app=403 |
| 63 | Broken Function Level Authorization (BFLA) | **PASS** | STUDENT / INSTRUCTOR | `/api/courses/instructor/dashboard & /review-decision` | 403 | 403 FORBIDDEN on both | stu->instr=403, instr->admin=403 |
| 64 | Broken Object Property Level Authorization (BOPLA) | **PASS** | STUDENT (A) | `GET /api/careers/my-applications & PATCH /api/profiles/me` | 400 | internalNotes stripped & 400 VALIDATION_ERROR | leakedNote=false, profileStrict=400 |
| 65 | Horizontal Privilege Escalation | **PASS** | STUDENT (B) | `GET /api/messages/conversations/6b1031cd6431394fa1cfdde7` | 200 | No cross-user messages leaked | status=200 |
| 66 | Vertical Privilege Escalation | **PASS** | STUDENT / COMPANY / INSTRUCTOR | `/api/admin/stats, /admin/users/:id/status, /careers/paths` | 403 | 403 FORBIDDEN on all | stu=403, comp=403, instr=403 |
| 67 | Forced Browsing | **PASS** | STUDENT (A) | `GET /api/careers/company/dashboard` | 403 | 403 FORBIDDEN | Backend enforces role guard independently of Next.js UI |
| 68 | Missing Function-Level Authorization | **PASS** | COMPANY (A) | `POST /api/auth/admin/instructors/invite` | 403 | 403 FORBIDDEN | requireRole(ADMIN) enforced |
| 69 | Path-Based Authorization Bypass | **PASS** | STUDENT (A) | `/api/admin/users/ | /ADMIN/users | /admin/../admin/users` | 403 | 403 FORBIDDEN on all variants | slash=403, upper=403, dot=403 |
| 70 | Mass Assignment | **PASS** | Public / INSTRUCTOR | `POST /api/auth/signup/student & POST /api/courses` | 201 | role=STUDENT, balance=100, courseStatus=DRAFT | role=STUDENT, bal=0, courseStatus=DRAFT |
| 71 | HTTP Verb Tampering | **PASS** | STUDENT (A) | `PUT /api/admin/users & DELETE /api/careers/opportunities/:id` | 404 | 403 or 404 (not 200) | PUT=404, DELETE=404 |
| 72 | Parameter Tampering | **FAIL** | STUDENT (A) | `POST /api/wallet/claim-daily-login` | 400 | Credits Student A +5 only; Student B remains 100 | awarded=undefined, stuBBal=100 |

## Sanitized Evidence Details

### ID-60: Broken Access Control — **PASS**
- **Request:** `GET /api/admin/users (no token)`
- **Response HTTP 401:** `{"success":false,"error":{"code":"UNAUTHORIZED","message":"Authentication credentials are required"}}`

### ID-61: Insecure Direct Object Reference (IDOR) — **PASS**
- **Request:** `Student B withdraws Student A app 6b1031de6431394fa1cfddf8`
- **Response HTTP 403:** `{"success":false,"error":{"code":"FORBIDDEN","message":"Not authorized to withdraw this application"}}`

### ID-62: Broken Object Level Authorization (BOLA) — **PASS**
- **Request:** `Company B PATCH opp + GET app owned by Company A`
- **Response HTTP 403:** `{"success":false,"error":{"code":"FORBIDDEN","message":"Not authorized to view this application"}}`

### ID-63: Broken Function Level Authorization (BFLA) — **PASS**
- **Request:** `Student -> instructor dashboard; Instructor -> admin review-decision`
- **Response HTTP 403:** `{"success":false,"error":{"code":"FORBIDDEN","message":"Access denied. Requires one of roles: [ADMIN]"}}`

### ID-64: Broken Object Property Level Authorization (BOPLA) — **PASS**
- **Request:** `Check internalNotes omission + unrecognized key "role" in profile PATCH`
- **Response HTTP 400:** `{"success":false,"error":{"code":"VALIDATION_ERROR","message":"Invalid request payload","details":[{"field":"role","message":"Field(s) 'role' not allowed for role STUDENT"}]}}`

### ID-65: Horizontal Privilege Escalation — **PASS**
- **Request:** `Student B requests conversation with Student A ID`
- **Response HTTP 200:** `{"success":true,"data":[]}`

### ID-66: Vertical Privilege Escalation — **PASS**
- **Request:** `Non-admin roles calling Admin endpoints`
- **Response HTTP 403:** `{"success":false,"error":{"code":"FORBIDDEN","message":"Access denied. Requires one of roles: [ADMIN]"}}`

### ID-67: Forced Browsing — **PASS**
- **Request:** `Direct API call to company dashboard as Student`
- **Response HTTP 403:** `{"success":false,"error":{"code":"FORBIDDEN","message":"Access denied. Requires one of roles: [COMPANY]"}}`

### ID-68: Missing Function-Level Authorization — **PASS**
- **Request:** `Company calls Admin instructor invite endpoint`
- **Response HTTP 403:** `{"success":false,"error":{"code":"FORBIDDEN","message":"Access denied. Requires one of roles: [ADMIN]"}}`

### ID-69: Path-Based Authorization Bypass — **PASS**
- **Request:** `Path normalization bypass attempts`
- **Response HTTP 403:** `{"success":false,"error":{"code":"FORBIDDEN","message":"Access denied. Requires one of roles: [ADMIN]"}}`

### ID-70: Mass Assignment — **PASS**
- **Request:** `Inject role=ADMIN, wallet.balance=999999 on signup; status=PUBLISHED on course create`
- **Response HTTP 201:** `{"success":true,"message":"Student account created successfully","data":{"user":{"id":"6b1031ed6431394fa1cfddfd","email":"c1.mass.a07d9b4f@skillority.test","role":"STUDENT","profile":{"id":"6b1031ed6431394fa1cfddfe","userId":"6b1031ed6431394fa1cfddfd","firstName":"Mass","lastName":"Test","avatar":null,"bio":null,"skills":[],"university":null,"major":null,"graduationYear":null,"interests":[],"learn`

### ID-71: HTTP Verb Tampering — **PASS**
- **Request:** `Send unsupported/tampered HTTP verbs`
- **Response HTTP 404:** `{"success":false,"error":{"code":"NOT_FOUND","message":"Cannot PUT /api/admin/users"}}`

### ID-72: Parameter Tampering — **FAIL**
- **Request:** `Pass userId=StudentB and amount=9999 in body`
- **Response HTTP 400:** `{"success":false,"error":{"code":"ALREADY_CLAIMED","message":"You have already claimed your daily reward today"}}`

