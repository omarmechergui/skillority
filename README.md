# Skillority — Career-Aligned Learning & Recruitment Platform

Skillority is a full-stack SaaS web platform connecting **Students**, **Instructors**, **Companies/Recruiters**, and **Administrators** across structured technical learning, freemium coin-gated progression, skill assessments, credential verification, community engagement, and career placement.

---

## 1. Project Overview

### Problem Statement
Early-career learners often struggle to bridge the gap between fragmented online courses and concrete employer hiring requirements, while companies lack verified, skill-mapped signals when evaluating student candidates.

### Solution & Value Proposition
Skillority unifies structured learning and recruitment into a single role-based platform:
- **Career-Path Alignment:** Students map their learning goals to structured career paths with skill-gap analysis and course recommendations.
- **Freemium Coin Economy:** Chapters 0–5 of published courses are free; advanced chapters (6+) unlock using platform Coins earned through daily logins, study missions, quizzes, and rewarded ad sessions.
- **Verified Credentials:** Course completion and final assessments issue unique credential IDs (`SKL-COMPL-*`, `SKL-ASSESS-*`) with public verification.
- **Integrated Recruitment Pipeline:** Companies publish opportunities, review skill-matched applicants, record private evaluations, schedule interviews, and issue offers.

---

## 2. User Roles & Capabilities

| Role | Key Capabilities |
|---|---|
| **Student (`STUDENT`)** | Self-signup & onboarding, course catalog browsing & enrollment, lesson completion, chapter quizzes & final assessments, Coin wallet & daily missions, career path tracking, job/internship applications, offer responses, community posts & direct messaging. |
| **Instructor (`INSTRUCTOR`)** | Admin-invited onboarding, course/chapter/lesson/quiz/assessment authoring, course review submission, student progress & enrollment analytics. |
| **Company (`COMPANY`)** | Self-signup & onboarding, opportunity CRUD & closing, applicant pipeline management, private candidate evaluation/notes/ratings, interview scheduling, offer creation, direct messaging. |
| **Admin (`ADMIN`)** | User directory & account status management (`isActive` + session revocation), instructor invitation & revocation, course review & approval queue, career path CRUD, opportunity moderation, platform statistics. |

---

## 3. Technology Stack & Architecture

| Layer | Technology (Actual Repository Versions) |
|---|---|
| **Frontend** | Next.js `^16.4.6` (App Router), React `^19.3.1`, JavaScript/JSX, Tailwind CSS `^3.4.19`, Lucide React `^1.82.0`, Geist fonts |
| **Backend** | Node.js (ESM), Express `^4.22.3`, Zod `^4.6.7`, Helmet `^8.0.0`, CORS `^2.8.5`, `express-rate-limit` `^8.7.5`, `cookie-parser` |
| **Database & ORM** | MongoDB Atlas with Prisma ORM `5.22.0` (`@prisma/client`) |
| **Authentication** | HS256 JWT (`jsonwebtoken`), `bcryptjs` (`SALT_ROUNDS = 12`), `httpOnly` + `SameSite=Lax` cookies, refresh token rotation with reuse detection, `tokenVersion` session revocation |
| **Tooling & Testing** | `pnpm` workspaces (`12.6.0`), ESLint `^9.39.5` flat config (`eslint-config-next` `^16.4.6`), Node.js test scripts, Playwright `^1.65.1` |

### System Architecture
- **Frontend (`http://localhost:3000`):** Next.js App Router organized by role route groups (`(public)`, `(onboarding)`, `(student)`, `(instructor)`, `(company)`, `(admin)`), communicating with the Express API via [apiClient.js](frontend/src/lib/apiClient.js) with single-flight `401` token refresh.
- **Backend (`http://localhost:5000`):** Modular Express REST API (`/api/auth`, `/api/profiles`, `/api/courses`, `/api/learning`, `/api/assessments`, `/api/wallet`, `/api/careers`, `/api/community`, `/api/messages`, `/api/admin`, `/api/health`) following `routes -> validators -> controllers -> services -> Prisma`.

---

## 4. Repository Structure

```text
skillority/
├── backend/
│   ├── prisma/              # Prisma MongoDB schema, seeders, and DB validation
│   ├── src/
│   │   ├── config/          # Database & connectivity initialization
│   │   ├── controllers/     # HTTP request/response handlers
│   │   ├── data/            # Career path definitions
│   │   ├── middleware/      # JWT auth, RBAC, and ownership guards
│   │   ├── routes/          # Express route definitions
│   │   ├── services/        # Business logic & atomic Prisma transactions
│   │   ├── utils/           # JWT, bcrypt/crypto, name parsing, input validation
│   │   ├── validators/      # Zod v4 request validation schemas
│   │   ├── app.js           # Express app, Helmet, CORS, rate limiting, error handler
│   │   └── server.js        # Server entrypoint & startup config validation
│   ├── tests/               # Unit, API, RBAC, and security regression tests
│   ├── eslint.config.mjs    # ESLint 9 flat configuration
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── app/             # Next.js App Router pages, layouts & /api/health
│   │   ├── components/      # Shared UI primitives & navigation shells
│   │   └── lib/             # API client, AuthProvider, domain API helpers
│   ├── eslint.config.mjs    # ESLint 9 + eslint-config-next flat configuration
│   ├── next.config.js       # Security headers, poweredByHeader: false, image patterns
│   ├── tailwind.config.js
│   └── package.json
├── e2e/                     # Playwright end-to-end test specs
├── docs/                    # Architecture, security audits, dependency & QA reports
├── .env.example             # Root environment reference
├── pnpm-workspace.yaml
└── package.json
```

---

## 5. Getting Started

### Prerequisites
- **Node.js:** `v20.x` or higher LTS (verified on `v24.21.0`)
- **pnpm:** `v9.x` or higher (verified on `12.6.0`)
- **MongoDB:** MongoDB Atlas cluster or replica-set-enabled MongoDB instance

### Installation
```bash
pnpm install
```

### Environment Setup
Copy the template files and configure your local values (never commit `.env` or `.env.local`):

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local
```

Key backend variables ([backend/.env.example](backend/.env.example)):
- `PORT` (default `5000`)
- `NODE_ENV` (`development` | `production` | `test`)
- `DATABASE_URL` (MongoDB connection string)
- `JWT_ACCESS_SECRET` & `JWT_REFRESH_SECRET` (minimum 32 characters; placeholder strings rejected in production)
- `JWT_ACCESS_EXPIRES_IN` (`15m`), `JWT_REFRESH_EXPIRES_IN` (`7d`)
- `CLIENT_ORIGIN` (`http://localhost:3000`)

Key frontend variables ([frontend/.env.example](frontend/.env.example)):
- `NEXT_PUBLIC_API_URL` (`http://localhost:5000/api`)
- `NEXT_PUBLIC_APP_NAME` (`Skillority`)

### Database Setup & Seeding
```bash
# Generate Prisma Client
pnpm --filter backend prisma:generate

# Push schema to MongoDB
pnpm --filter backend prisma:push

# Seed development data
pnpm seed

# Validate database integrity
pnpm test:db
```

---

## 6. Development, Build & Testing Commands

```bash
# Run both frontend (3000) and backend (5000) concurrently
pnpm dev

# Run individually
pnpm dev:frontend
pnpm dev:backend

# Lint both workspaces (ESLint 9 flat config)
pnpm lint

# Production build (frontend)
pnpm build:frontend

# Backend unit, RBAC, and security regression suites
node backend/tests/auth.unit.test.js
node backend/tests/rbac.regression.test.js
node backend/tests/security-remediation-phase5.test.js
node backend/tests/security-audit-regression.test.js
```

Health check endpoints:
- Frontend: `http://localhost:3000/api/health`
- Backend: `http://localhost:5000/api/health`

---

## 7. Security Posture

Skillority implements backend-enforced RBAC (`requireAuth`, `requireRole`, `requireOwnershipOrAdmin`), `bcryptjs` password hashing, JWT `tokenVersion` revocation on logout/deactivation/password reset, refresh token reuse detection, Zod v4 input validation (including `http:`/`https:` URL scheme enforcement), Helmet & Next.js security headers, and atomic Prisma transactions for coin/learning invariants.

A 200-category security assessment and remediation campaign was completed and documented in:
- [Security Final Report](docs/security/testing/SECURITY_FINAL_REPORT.md)
- [200-Vulnerability Matrix](docs/security/testing/VULNERABILITY_MATRIX_200.md)
- [Security Findings](docs/security/testing/SECURITY_FINDINGS.md)

**Known Accepted / Environmental Considerations:**
- Local `development` runs over HTTP without a production reverse proxy or TLS termination; production deployments must enforce HTTPS/HSTS and reverse-proxy hardening.
- Frontend `AuthProvider` stores the short-lived `accessToken` in `localStorage` alongside `httpOnly` cookies; migrating entirely to `httpOnly` cookie authentication is planned as a future hardening step.
- Email delivery (`forgotPassword`) logs reset tokens in `development` mode and requires an SMTP/email provider integration for `production`.

---

## 8. Documentation Index

See [docs/README.md](docs/README.md) for the full documentation index, including:
- [Architecture Overview](docs/ARCHITECTURE.md) & [Backend API Contracts](docs/BACKEND_API_CONTRACTS.md)
- [Dependency Audit Report](docs/dependency-management/DEPENDENCY_AUDIT_REPORT.md) & [Dependency Upgrade Report](docs/dependency-management/DEPENDENCY_UPGRADE_REPORT.md)
- [Repository Cleanup Report](docs/REPOSITORY_CLEANUP_REPORT.md)

---

## 9. Project Status & Roadmap

- **Implemented:** Full multi-role authentication & onboarding, course/chapter/lesson/quiz/final-assessment lifecycle, freemium Coin wallet & daily missions/ad rewards, certificate issuance & public verification, career paths & recruitment pipeline (applications, evaluations, interviews, offers), community posts/comments, 1-on-1 messaging, notifications, and admin governance.
- **Planned / Production Readiness:** External SMTP/email verification & password-reset delivery, real payment gateway integration for Coin packages, `httpOnly`-only frontend auth transport, and production reverse-proxy/TLS deployment configuration.

---

## 10. Contributing

1. Branch from `main` and keep frontend (`frontend/`) and backend (`backend/`) workspace boundaries intact.
2. Use `pnpm` only and JavaScript/JSX (no TypeScript).
3. Ensure `pnpm lint`, `pnpm build:frontend`, and relevant `backend/tests/*` suites pass before opening a pull request.
4. Never commit `.env` files, credentials, or local test dumps.
