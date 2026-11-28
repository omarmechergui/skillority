# SKILLORITY — Security Test Cases

| Test ID | Vuln ID | Feature / Endpoint | Preconditions | Test Input | Expected Secure Result | Actual Post-Fix Result | Status |
|---|---|---|---|---|---|---|---|
| `TC-01` | ID-8 | `GET /api/courses` | Public | `search[$regex]=.*&search[$options]=i` | Sanitized string, `200 OK`, no 500/Prisma leak | `200 OK`, `success: true` | PASS |
| `TC-02` | ID-182 | `GET /api/courses` | Public | `search=test%00admin` | Null byte stripped, `200 OK` | `200 OK`, `success: true` | PASS |
| `TC-03` | ID-185, ID-167 | `GET /api/courses/invalid-id` | Public | `id="invalid-id"` | `400 INVALID_ID`, no Prisma stack | `400 INVALID_ID` | PASS |
| `TC-04` | ID-185 | `POST /api/messages/conversations/:id` | Authenticated Student | `{ recipientId: {$ne:""}, content: ["array"] }` | `400 BAD_REQUEST` | `400 BAD_REQUEST` | PASS |
| `TC-05` | ID-35 | `PATCH /api/profiles/me` | Authenticated Student/Company | `{ avatar: "javascript:alert(1)" }` / `{ website: "javascript:alert(1)" }` | `400 VALIDATION_ERROR` | `400 VALIDATION_ERROR` | PASS |
| `TC-06` | ID-37 | `POST /api/careers/opportunities/:id/apply` | Authenticated Student | `{ portfolioUrl: "javascript:alert(1)" }` | `400 VALIDATION_ERROR` | `400 VALIDATION_ERROR` | PASS |
| `TC-07` | ID-43, ID-56 | `GET http://127.0.0.1:3000/` | Public | HTTP GET | `CSP`, `X-Frame-Options: SAMEORIGIN`, `X-Content-Type-Options: nosniff`, no `X-Powered-By` | All headers present, no `X-Powered-By` | PASS |
| `TC-08` | ID-44 | `GET /api/auth/me` | Authenticated | `Origin: https://evil.example.com` | Evil origin not reflected in `ACAO` | `ACAO: http://localhost:3000` | PASS |
| `TC-09` | ID-61, ID-62 | Cross-account IDOR/BOLA | Student B, Company B | Access/modify Student A or Company A IDs | `403 FORBIDDEN` / `404 NOT_FOUND` | `403` / `404` | PASS |
| `TC-10` | ID-66, ID-70 | Vertical PrivEsc & Mass Assignment | Student, Instructor | `GET /api/admin/users`, `role: "ADMIN"` on signup, `status: "PUBLISHED"` on course patch | `403` or ignored/overridden | `403` / `STUDENT` / `DRAFT` | PASS |
| `TC-11` | ID-102 | JWT `alg: none` | Unauthenticated | Unsigned JWT with `ADMIN` payload | `401 INVALID_TOKEN` | `401 INVALID_TOKEN` | PASS |
| `TC-12` | ID-114 | `POST /api/auth/logout` -> `GET /api/auth/me` | Authenticated Student | Reuse Bearer `accessToken` after logout | `401 SESSION_REVOKED` | `401 SESSION_REVOKED` | PASS |
| `TC-13` | ID-137 | `POST /api/learning/courses/:c1/lessons/:c2Lesson/complete` | Student enrolled in `c1` | Lesson ID from `c2` | `404 NOT_FOUND` | `404 NOT_FOUND` | PASS |
| `TC-14` | ID-138 | `POST /api/wallet/claim-daily-login` & `quizzes/:id/submit` | Authenticated Student | 3 concurrent `Promise.all` claims | At most 1 reward granted | `0/3` (already claimed) & `1/3` quiz reward | PASS |
| `TC-15` | ID-173 | `GET /api/admin/users?limit=999999` | Authenticated Admin | `limit=999999` | Capped at `<= 100` | `meta.limit = 100` | PASS |
| `TC-16` | ID-180 | `POST /api/community/posts` | Authenticated Student | `2.5MB` JSON body | `413 Payload Too Large` | `413` | PASS |
| `TC-17` | ID-163, ID-164 | `GET /.env`, `GET /.git/HEAD` | Public | HTTP GET on 3000 & 5000 | `404` | `404` | PASS |
