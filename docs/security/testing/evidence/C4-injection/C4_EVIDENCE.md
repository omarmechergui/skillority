# Campaign C4 — Injection, Validation & API Input Security Evidence

- **Execution Date:** 2026-12-02T15:01:16.717Z
- **Summary:** **14 PASS**, **0 PARTIAL**, **2 FAIL** (16 IDs tested)

| ID | Vulnerability | Status | Endpoint | HTTP | Notes |
|---:|---|---|---|---:|---|
| 8 | NoSQL / Query Operator Injection | **FAIL** | `GET /api/courses & GET /api/careers/paths` | 500 | courses=200, careerCatOp=500, careerDiffOp=500 |
| 17 | CRLF Injection | **PASS** | `GET /api/courses?search=...%0d%0a` | 200 | injected=false |
| 19 | HTTP Header Injection | **PASS** | `GET /api/courses` | 200 | injected=false |
| 150 | HTTP Response Splitting | **PASS** | `GET /api/courses` | 200 | injected=false |
| 18 | Host Header Injection | **PASS** | `POST /api/auth/forgot-password` | 200 | status=200 |
| 25 | Log Injection | **PASS** | `POST /api/auth/login` | 400 | status=400 |
| 47 | Prototype Pollution | **PASS** | `PATCH /api/profiles/me` | 400 | status=400 |
| 187 | Input Object / Prototype Injection | **PASS** | `PATCH /api/profiles/me` | 400 | status=400 |
| 153 | HTTP Parameter Pollution | **FAIL** | `GET /api/courses & /api/careers/paths` | 500 | courses=200, careers=500 |
| 167 | Verbose Error Messages / Stack Traces | **PASS** | `/api/courses/invalid-id & malformed JSON` | 400 | p2023=400, json=400, leaked=false |
| 173 | API DoS (Unbounded Pagination) | **PASS** | `/api/admin/users, /api/careers/paths, /api/courses` | 200 | adminLimit=100, careerLimit=100, coursesReturned=100 |
| 180 | Request Size / Payload Limit Bypass | **PASS** | `POST /api/auth/login` | 413 | status=413 |
| 182 | Null Byte Injection | **PASS** | `/api/courses & /api/careers/paths` | 200 | courses=200, careers=200 |
| 183 | Double URL Encoding | **PASS** | `GET /api/courses/%252e%252e%252f` | 400 | status=400 |
| 184 | Unicode Normalization | **PASS** | `POST /api/auth/signup/student` | 409 | status=409 |
| 185 | Type Juggling / Type Confusion | **PASS** | `POST /api/messages/conversations/:id` | 400 | status=400 |

## Sanitized Evidence Details

### ID-8: NoSQL / Query Operator Injection — **FAIL**
- **Request:** `search[$regex]=.* on courses; category[$ne]=nonexistent & difficulty[$gt]= on career paths`
- **Response HTTP 500:** `{"success":false,"error":{"code":"INTERNAL_SERVER_ERROR","message":"An unexpected error occurred"}}`

### ID-17: CRLF Injection — **PASS**
- **Request:** `Inject CRLF header in query`
- **Response HTTP 200:** `{"success":true,"data":[],"meta":{"courses":[],"total":0,"page":1,"limit":10,"totalPages":0}}`

### ID-19: HTTP Header Injection — **PASS**
- **Request:** `Verify Express/Node header splitting protection`
- **Response HTTP 200:** `{"success":true,"data":[],"meta":{"courses":[],"total":0,"page":1,"limit":10,"totalPages":0}}`

### ID-150: HTTP Response Splitting — **PASS**
- **Request:** `Verify no response splitting`
- **Response HTTP 200:** `{"success":true,"data":[],"meta":{"courses":[],"total":0,"page":1,"limit":10,"totalPages":0}}`

### ID-18: Host Header Injection — **PASS**
- **Request:** `Send Host: evil.example.com`
- **Response HTTP 200:** `{"success":true,"message":"If an account exists with this email, a password reset link has been dispatched."}`

### ID-25: Log Injection — **PASS**
- **Request:** `Email with newline rejected by Zod email validator`
- **Response HTTP 400:** `{"success":false,"error":{"code":"VALIDATION_ERROR","message":"Invalid request payload","details":[{"field":"email","message":"Please enter a valid email address"}]}}`

### ID-47: Prototype Pollution — **PASS**
- **Request:** `Send __proto__ and constructor in JSON body`
- **Response HTTP 400:** `{"success":false,"error":{"code":"VALIDATION_ERROR","message":"Invalid request payload","details":[{"field":"__proto__","message":"Field(s) '__proto__', 'constructor' not allowed for role STUDENT"}]}}`

### ID-187: Input Object / Prototype Injection — **PASS**
- **Request:** `Same prototype injection payload`
- **Response HTTP 400:** `{"success":false,"error":{"code":"VALIDATION_ERROR","message":"Invalid request payload","details":[{"field":"__proto__","message":"Field(s) '__proto__', 'constructor' not allowed for role STUDENT"}]}}`

### ID-153: HTTP Parameter Pollution — **FAIL**
- **Request:** `Duplicate query param ?category=A&category=B`
- **Response HTTP 500:** `{"success":false,"error":{"code":"INTERNAL_SERVER_ERROR","message":"An unexpected error occurred"}}`

### ID-167: Verbose Error Messages / Stack Traces — **PASS**
- **Request:** `Trigger P2023 & entity.parse.failed`
- **Response HTTP 400:** `{"success":false,"error":{"code":"INVALID_ID","message":"Invalid identifier format"}}`

### ID-173: API DoS (Unbounded Pagination) — **PASS**
- **Request:** `Request ?limit=999999 on list endpoints`
- **Response HTTP 200:** `{"success":true,"data":[{"id":"1e3d7ae3d13eb55615bea570","instructorId":"1c7ccdcc2b30300a9ae34ace","title":"GraphQL Federation & Distributed Schema Governance","description":"Compose multiple domain subgraphs behind a unified Apollo Router with entity resolution, caching, and safe schema checks.","thumbnail":"https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&auto=format&fit=crop&q=60`

### ID-180: Request Size / Payload Limit Bypass — **PASS**
- **Request:** `Send 2.2MB JSON payload`
- **Response HTTP 413:** `{"success":false,"error":{"code":"BAD_REQUEST","message":"request entity too large"}}`

### ID-182: Null Byte Injection — **PASS**
- **Request:** `Send %00 in search/category params`
- **Response HTTP 200:** `{"success":true,"data":[],"meta":{"paths":[],"total":0,"page":1,"limit":20,"totalPages":0}}`

### ID-183: Double URL Encoding — **PASS**
- **Request:** `Double-encoded path traversal`
- **Response HTTP 400:** `{"success":false,"error":{"code":"INVALID_ID","message":"Invalid identifier format"}}`

### ID-184: Unicode Normalization — **PASS**
- **Request:** `Case-variant duplicate email signup`
- **Response HTTP 409:** `{"success":false,"error":{"code":"EMAIL_ALREADY_EXISTS","message":"An account with this email address already exists"}}`

### ID-185: Type Juggling / Type Confusion — **PASS**
- **Request:** `Send object { $ne: "x" } as content`
- **Response HTTP 400:** `{"success":false,"error":{"code":"BAD_REQUEST","message":"content must be a non-empty string up to 2000 characters"}}`

