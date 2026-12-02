# SKILLORITY — Stage B: Full 200-Vulnerability Applicability Assessment Report

- **Assessment Date:** 2026-12-02
- **Verified Commit:** `110e0af` on `main` (clean working tree)
- **Stage A Baseline:** [SECURITY_CAMPAIGN_2026-12-02.md](file:///c:/Users/USER/Desktop/skillority/docs/security/testing/SECURITY_CAMPAIGN_2026-12-02.md)
- **Complete Matrix:** [VULNERABILITY_MATRIX_200.md](file:///c:/Users/USER/Desktop/skillority/docs/security/testing/VULNERABILITY_MATRIX_200.md) (programmatically validated: **200 unique IDs**, `1–200`, 0 missing, 0 duplicates)

---

## 1. Applicability & Execution Totals

### Applicability Breakdown (Total = 200)
| Classification | Count |
|---|---:|
| `APPLICABLE` | **108** |
| `CONDITIONAL` | **18** |
| `NOT APPLICABLE` | **74** |
| `NEEDS INVESTIGATION` | **0** |
| **Total** | **200** |

### Execution Classification Breakdown (Total = 200)
| Execution Method | Count | IDs |
|---|---:|---|
| `LOCAL TEST` | **94** | `8, 11, 17, 18, 19, 22, 25, 34, 35, 36, 37, 40, 41, 42, 43, 44, 45, 47, 49, 50, 54, 55, 56, 57, 59, 60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 81, 82, 86, 87, 88, 90, 91, 92, 94, 99, 100, 101, 102, 103, 105, 106, 107, 114, 115, 119, 137, 138, 139, 141, 142, 143, 150, 153, 154, 160, 161, 162, 163, 164, 165, 166, 167, 168, 171, 173, 180, 182, 183, 184, 185, 187, 188, 189, 200` |
| `STATIC ANALYSIS` | **43** | `9, 10, 12, 20, 23, 24, 30, 38, 46, 48, 51, 52, 53, 58, 80, 84, 93, 95, 96, 97, 98, 104, 108, 116, 117, 120, 121, 122, 130, 131, 134, 135, 136, 140, 155, 156, 169, 179, 192, 193, 194, 195, 196` |
| `MANUAL REVIEW` | **4** | `83, 85, 172, 181` |
| `STAGING REQUIRED` | **4** | `89, 152, 197, 199` |
| `INFRASTRUCTURE REQUIRED` | **6** | `144, 147, 148, 149, 151, 198` |
| `NOT EXECUTABLE` | **49** | `1–7, 13–16, 21, 26–29, 31–33, 39, 109–113, 118, 123–129, 132–133, 145–146, 157–159, 170, 174–178, 186, 190–191` |

---

## 2. Revalidation of Previous Findings (`FIND-01` – `FIND-09`)

### Previously Fixed Findings Requiring Stage C Retesting
All 7 previously fixed findings (`FIND-01`–`FIND-07`) remain present in code and passed Stage A regression suites, and are scheduled for full Stage C campaign retesting:
- **FIND-01 (`ID-137`):** Cross-course lesson completion guard in `backend/src/services/learning.service.js#L70-L72`. Also flagged for Stage C check: `claimCompletionCertificate` (`assessment.service.js#L230-L262`) vs final assessment completion rule.
- **FIND-02 (`ID-35, 37, 45`):** `isSafeHttpUrl` / `safeOptionalHttpUrlSchema` in `backend/src/utils/validation.js#L26-L49`.
- **FIND-03 (`ID-114`):** `tokenVersion` increment on logout in `backend/src/controllers/auth.controller.js#L312-L317`.
- **FIND-04 (`ID-8, 153, 167, 182, 185`):** Global error masking in `backend/src/app.js#L91-L139` and `sanitizeQueryString()` in `course.controller.js`, `community.controller.js`, `admin.controller.js`. **Note for Stage C:** `career.controller.js#L10` (`listCareerPaths`) still uses `cleanParam` instead of `sanitizeQueryString()`, requiring targeted NoSQL operator & null-byte testing on `category`/`difficulty`.
- **FIND-05 (`ID-43, 55, 56, 59, 160`):** Security headers in `frontend/next.config.js#L22-L47`. **Note for Stage C:** `script-src` includes `'unsafe-inline' 'unsafe-eval'` (`next.config.js#L34`), requiring CSP bypass assessment (`ID-56`).
- **FIND-06 (`ID-173`):** Bounded `[1, 100]` pagination in `admin.service.js#L4-L5` and `career.service.js#L84-L85`.
- **FIND-07 (`ID-138, 196`):** Transactional quiz reward check in `assessment.service.js#L107-L119` and removal of hardcoded ad secret fallback in `wallet.service.js#L59-L68`.

### Unresolved / Accepted-Risk Findings
1. **FIND-08 (`ID-200`) — Dependency Advisories (`pnpm audit`):**
   - **Critical — `cross-spawn` (`>=7.0.0 <7.1.0`, patched `>=7.1.0`):** Installed `cross-spawn@7.0.6`. Chain: `eslint@9.39.5` (and `@eslint-community/eslint-utils`, `@typescript-eslint/*`, `eslint-config-next@16.4.6`, `eslint-plugin-*`) -> `backend@1.0.0` (`devDependencies`) and `frontend@0.1.0` (`devDependencies`). **Not present in production dependencies.**
   - **High — `zod` (`<4.6.6`, patched `>=4.6.6`):** Installed `zod@3.25.76`. Chain: `eslint-plugin-react-hooks@7.1.1` (and `zod-validation-error@4.0.2`) -> `eslint-config-next@16.4.6` -> `frontend@0.1.0` (`devDependencies`). **Not present in production dependencies** (`backend@1.0.0` production `dependencies` uses patched `zod@4.6.7`).
2. **FIND-09 (`ID-78`) — `localStorage` Access Token Storage:**
   - `frontend/src/lib/auth.js#L16,L54` and `frontend/src/lib/apiClient.js#L68,L106` store `skillority_token` in `localStorage` and send it as `Authorization: Bearer <token>`, alongside `httpOnly` cookies.
   - **Status:** Unresolved architectural risk. Even with React JSX escaping and CSP, `localStorage` remains readable by any script executing on the frontend origin (and `next.config.js` CSP currently permits `'unsafe-inline'` and `'unsafe-eval'`).

---

## 3. Infrastructure Requirements Analysis (`ID-144, 147, 148, 149, 151, 198`)

Repository inspection confirmed **zero** Nginx, Docker, Caddy, Vercel, CDN, or TLS terminator configuration files in `C:\Users\USER\Desktop\skillority`. `backend` runs plain HTTP/1.1 Express (`port 5000`) and `frontend` runs plain HTTP/1.1 Next.js (`port 3000`). No private unscoped `.npmrc` registry is configured (`pnpm-lock.yaml` uses `https://registry.npmjs.org/`).

| ID | Vulnerability | Classification | Missing Infrastructure |
|---|---|---|---|
| **144** | HTTP Request Smuggling | `CONDITIONAL` / `INFRASTRUCTURE REQUIRED` | Front-end reverse proxy (Nginx/ALB/Cloudflare) + upstream Express hop |
| **147** | Request Tunneling | `CONDITIONAL` / `INFRASTRUCTURE REQUIRED` | Reverse proxy / CDN edge layer |
| **148** | Client-Side Desync | `CONDITIONAL` / `INFRASTRUCTURE REQUIRED` | Production reverse proxy / TLS connection reuse |
| **149** | Pause-Based Desync | `CONDITIONAL` / `INFRASTRUCTURE REQUIRED` | Production reverse proxy read-timeout configuration |
| **151** | Web Cache Poisoning | `CONDITIONAL` / `INFRASTRUCTURE REQUIRED` | External CDN / caching reverse proxy |
| **198** | TLS Downgrade | `CONDITIONAL` / `INFRASTRUCTURE REQUIRED` | Production TLS/HTTPS terminator |

*(Note: `ID-145` HTTP/2 Request Smuggling and `ID-146` HTTP/2 Downgrade are `NOT APPLICABLE` / `NOT EXECUTABLE` because no HTTP/2 proxy or server exists in the repository; `ID-89, 152, 197, 199` are `STAGING REQUIRED` because they depend on HTTPS/CDN deployment.)*

---

## 4. Not-Applicable Categories & Justification (74 IDs)
- **SQL Injection (`1–7`):** `schema.prisma` uses `provider = "mongodb"`; no SQL engine or driver exists.
- **XML / XSLT / XPath / XXE / LDAP / SMTP / LaTeX / GraphQL (`12–16, 20–21, 32–33, 174–178, 190`):** No XML parser, XSLT, LDAP, SMTP mailer, LaTeX compiler, or GraphQL server in dependencies or routes.
- **Java / C Memory / Subprocess / Template Engines (`9–10, 26–31, 186, 191`):** Node.js managed runtime; 0 `child_process`/`exec`/`spawn` calls, 0 SSR template engines.
- **Frontend/Feature Absences (`23–24, 39, 51–52, 83, 95–98, 108–113, 140, 155–159, 170`):** No user CSS injection, no CSV export, no `postMessage`, no WebSockets, no MFA/OTP/CAPTCHA/email-verification gate, no OAuth/OIDC/SAML (Google button is an inactive placeholder), no live payment gateway, no cloud object storage, no DNS infra.
- **File Upload / Archive / FS Sinks (`118, 120–129, 132–136`):** 0 `multer`/`formidable`/upload endpoints, 0 archive/image/PDF processors, 0 `fs.readFile`/`writeFile`/`unlink` endpoints.
- **Crypto / HTTP/2 (`145–146, 193–194`):** No HTTP/2 proxy, no AES-CBC padding oracle, uses HMAC-SHA256 rather than raw hash concatenation.

---

## 5. Recommended Stage C Execution Order

1. **Phase C1 — Access Control & Multi-Role Authorization (`ID-60–72`):** Highest-impact surface across Student, Instructor, Company, and Admin boundaries (IDOR, BOLA, BFLA, BOPLA, Mass Assignment, Forced Browsing).
2. **Phase C2 — Business Logic & Concurrency (`ID-137–143`):** Coin wallet, daily login (+5), missions (max +25), ad reward replay/cooldown, freemium chapter 6+ unlock, quiz/assessment TOCTOU, and certificate issuance rules.
3. **Phase C3 — Authentication, Session & JWT (`ID-73–107, 114–115`):** Rate limiting (`authLimiter` + `trust proxy: 1` `X-Forwarded-For` test), `tokenVersion` revocation, password reset, `alg:none`/tampered JWTs, and `localStorage` exposure (`FIND-09`).
4. **Phase C4 — Injection, Input Validation & API DoS (`ID-8, 17–19, 25, 47, 150, 153–154, 167, 173, 180, 182–189`):** Focus on `career.controller.js#L10` (`cleanParam` vs `sanitizeQueryString`), pagination bounds, and error masking.
5. **Phase C5 — XSS, Client-Side & Security Headers (`ID-11, 22, 34–59, 160–171`):** Stored/Blind XSS URL checks, `next.config.js` CSP (`unsafe-inline`/`unsafe-eval`), CORS, and sensitive file/header probes.
6. **Phase C6 — Static Analysis, Manual Review & Supply Chain (`43` Static + `4` Manual + `ID-200`):** Finalize static sink/crypto/ReDoS proofs, route inventory (`ID-172, 181`), and `FIND-08` verification.
7. **Phase C7 — Staging / Infrastructure Handoff (`ID-89, 144, 147–149, 151–152, 197–199`):** Document exact staging/proxy/TLS test procedures for execution once deployed behind reverse proxy + TLS.

---

**Stage B Complete.** Awaiting authorization to proceed to **Stage C** execution.
