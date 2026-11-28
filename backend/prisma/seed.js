/**
 * Skillority Database Seeder (Deterministic, Configurable & Idempotent)
 *
 * Usage:
 *   pnpm --filter backend seed
 *   STUDENTS_COUNT=500 INSTRUCTORS_COUNT=100 COMPANIES_COUNT=20 COURSES_COUNT=150 pnpm --filter backend seed
 *
 * Safety & Integrity Guarantees:
 * - Refuses to run when NODE_ENV === 'production'.
 * - Never resets the database or deletes non-seed QA/real records.
 * - Deterministic PRNG + SHA-256 ObjectIds make every run reproducible.
 * - Safely reconciles & enriches already-seeded data and creates zero duplicates on re-runs.
 */

import crypto from 'crypto';
import { PrismaClient } from '@prisma/client';
import { hashPassword } from '../src/utils/security.js';
import { INITIAL_CAREER_PATHS } from '../src/data/careerPaths.data.js';
import {
  TUNISIAN_FIRST_NAMES_MALE,
  TUNISIAN_FIRST_NAMES_FEMALE,
  INTERNATIONAL_FIRST_NAMES_MALE,
  INTERNATIONAL_FIRST_NAMES_FEMALE,
  TUNISIAN_LAST_NAMES,
  INTERNATIONAL_LAST_NAMES,
  UNIVERSITIES,
  MAJORS,
  SKILLS_POOL,
  STUDENT_BIOS,
  INSTRUCTOR_BIOS,
  INSTRUCTOR_EXPERIENCES,
  EXPERIENCE_LEVELS,
  LANGUAGE_PROFILES,
  STUDENT_LOCATIONS,
  INSTRUCTOR_LOCATIONS,
  CAREER_OBJECTIVES,
} from './seed-data/raw-profiles.js';
import { COURSE_DEFINITIONS } from './seed-data/raw-courses.js';
import { COMPANIES_DATA } from './seed-data/raw-companies.js';
import { COMMUNITY_TOPICS } from './seed-data/raw-community.js';

const prisma = new PrismaClient();

const SEED_EPOCH = new Date('2026-11-24T12:00:00.000Z');
const FREE_CHAPTER_LIMIT = 5; // Orders 0..5 are free; order >= 6 cost PAID_CHAPTER_COST coins
const PAID_CHAPTER_COST = 50;
const QUIZ_REWARD_COINS = 20;

const CONFIG = {
  studentsCount: parsePositiveInt(process.env.STUDENTS_COUNT, 500),
  instructorsCount: parsePositiveInt(process.env.INSTRUCTORS_COUNT, 100),
  companiesCount: parsePositiveInt(process.env.COMPANIES_COUNT, 20),
  coursesCount: Math.min(
    parsePositiveInt(process.env.COURSES_COUNT, COURSE_DEFINITIONS.length),
    COURSE_DEFINITIONS.length
  ),
  demoPassword: process.env.SEED_DEMO_PASSWORD || 'DevTestPass2026!',
  batchSize: 150,
  concurrency: 18,
};

function parsePositiveInt(raw, fallback) {
  const n = Number.parseInt(String(raw ?? ''), 10);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

// ── Deterministic Helpers ─────────────────────────────────────────────────────

function detObjectId(key) {
  return crypto.createHash('sha256').update(String(key)).digest('hex').slice(0, 24);
}

function hashNumber(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function createRng(seedValue) {
  let state = (typeof seedValue === 'string' ? hashNumber(seedValue) : seedValue) || 1;
  return () => {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pick(rng, arr) {
  return arr[Math.floor(rng() * arr.length)];
}

function pickN(rng, arr, count) {
  const copy = [...arr];
  const out = [];
  const limit = Math.min(count, copy.length);
  for (let i = 0; i < limit; i++) {
    const idx = Math.floor(rng() * copy.length);
    out.push(copy.splice(idx, 1)[0]);
  }
  return out;
}

function daysAgo(days, extraHours = 0) {
  return new Date(SEED_EPOCH.getTime() - (days * 24 + extraHours) * 3600 * 1000);
}

function daysAhead(days) {
  return new Date(SEED_EPOCH.getTime() + days * 24 * 3600 * 1000);
}

function isManagedSeedEmail(email) {
  const lower = String(email || '').toLowerCase();
  return lower.endsWith('@skillority.app') || lower.endsWith('@skillority.tn');
}

function slugEmailPart(str) {
  return String(str)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '')
    .slice(0, 24);
}

function avatarUrlFor(seed) {
  return `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(seed)}`;
}

// ── Database Execution Helpers ────────────────────────────────────────────────

async function createManyChunked(delegate, rows, chunkSize = CONFIG.batchSize) {
  if (!rows || rows.length === 0) return 0;
  let inserted = 0;
  for (let i = 0; i < rows.length; i += chunkSize) {
    const chunk = rows.slice(i, i + chunkSize);
    const res = await withRetry(() => delegate.createMany({ data: chunk }));
    inserted += res?.count ?? chunk.length;
  }
  return inserted;
}

async function runBatched(items, concurrency, fn) {
  if (!items || items.length === 0) return 0;
  let processed = 0;
  for (let i = 0; i < items.length; i += concurrency) {
    const slice = items.slice(i, i + concurrency);
    await Promise.all(slice.map((item) => withRetry(() => fn(item))));
    processed += slice.length;
  }
  return processed;
}

async function withRetry(fn, retries = 2) {
  let attempt = 0;
  while (true) {
    try {
      return await fn();
    } catch (err) {
      attempt++;
      const msg = String(err?.message || '');
      const isTransient =
        msg.includes('TransientTransactionError') ||
        msg.includes('WriteConflict') ||
        msg.includes('ECONNRESET') ||
        msg.includes('ETIMEDOUT') ||
        msg.includes('Server selection timed out');
      if (!isTransient || attempt > retries) {
        throw err;
      }
      await new Promise((r) => setTimeout(r, 250 * attempt));
    }
  }
}

// ── Rich Domain-Specific Curriculum Builders ─────────────────────────────────

const CATEGORY_LANGUAGE = {
  'Web Development': 'typescript',
  'Mobile Development': 'dart',
  'Data Science & AI': 'python',
  'Cloud & DevOps': 'yaml',
  Cybersecurity: 'bash',
  'Software Architecture': 'typescript',
  'UI/UX Design': 'css',
};

function buildCodeSnippet(course, chapterTitle, lessonTitle) {
  const tags = (course.tags && course.tags.length > 0 ? course.tags : [course.category]).join(', ');
  const lang = CATEGORY_LANGUAGE[course.category] || 'typescript';
  if (lang === 'python') {
    return [
      `# ${course.title} — ${chapterTitle}`,
      `# Focus tags: ${tags}`,
      `from dataclasses import dataclass`,
      ``,
      `@dataclass(frozen=True)`,
      `class ModuleConfig:`,
      `    lesson: str = "${lessonTitle.replace(/"/g, "'")}"`,
      `    threshold: float = 0.85`,
      ``,
      `def evaluate_pipeline(metrics: list[float], cfg: ModuleConfig) -> dict:`,
      `    avg_score = round(sum(metrics) / max(len(metrics), 1), 4)`,
      `    return {"lesson": cfg.lesson, "score": avg_score, "healthy": avg_score >= cfg.threshold}`,
    ].join('\n');
  }
  if (lang === 'yaml') {
    return [
      `# ${course.title} — ${chapterTitle}`,
      `apiVersion: apps/v1`,
      `kind: Deployment`,
      `metadata:`,
      `  name: ${slugEmailPart(chapterTitle).slice(0, 20) || 'skillority'}-service`,
      `  labels:`,
      `    track: "${course.level.toLowerCase()}"`,
      `spec:`,
      `  replicas: 3`,
      `  template:`,
      `    spec:`,
      `      containers:`,
      `        - name: app`,
      `          resources:`,
      `            limits: { cpu: "500m", memory: "256Mi" }`,
    ].join('\n');
  }
  if (lang === 'bash') {
    return [
      `#!/usr/bin/env bash`,
      `# ${course.title} — ${lessonTitle}`,
      `set -euo pipefail`,
      `TARGET_SCOPE="${course.tags?.[0] || 'Security Audit'}"`,
      `echo "[audit] Verifying baseline checks for: $TARGET_SCOPE"`,
      `openssl rand -hex 32 > /tmp/session_nonce.key`,
      `chmod 600 /tmp/session_nonce.key`,
    ].join('\n');
  }
  if (lang === 'css') {
    return [
      `/* ${course.title} — ${lessonTitle} */`,
      `:root {`,
      `  --surface-primary: #ffffff;`,
      `  --text-primary: #0f172a;`,
      `  --focus-ring: 0 0 0 3px rgba(37, 99, 235, 0.35);`,
      `}`,
      `.interactive-card:focus-visible {`,
      `  outline: 2px solid #2563eb;`,
      `  box-shadow: var(--focus-ring);`,
      `}`,
    ].join('\n');
  }
  if (lang === 'dart') {
    return [
      `// ${course.title} — ${lessonTitle}`,
      `class ModuleState {`,
      `  final String topic;`,
      `  final bool synced;`,
      `  const ModuleState({required this.topic, this.synced = true});`,
      `}`,
      ``,
      `ModuleState buildState() => const ModuleState(topic: '${chapterTitle.replace(/'/g, '')}');`,
    ].join('\n');
  }
  return [
    `// ${course.title} — ${lessonTitle}`,
    `// Skills: ${tags}`,
    `export async function runModuleCheck(input: { moduleId: string; strict?: boolean }) {`,
    `  if (!input.moduleId) throw new Error('moduleId is required');`,
    `  return {`,
    `    chapter: '${chapterTitle.replace(/'/g, '')}',`,
    `    status: input.strict ? 'validated' : 'ready',`,
    `    timestamp: new Date().toISOString(),`,
    `  };`,
    `}`,
  ].join('\n');
}

function buildLessonPayload(course, chapterTitle, lessonTitle, lessonIndex) {
  const tagsText = (course.tags || [course.category]).slice(0, 3).join(', ');
  const lang = CATEGORY_LANGUAGE[course.category] || 'typescript';
  const snippet = buildCodeSnippet(course, chapterTitle, lessonTitle);
  const lead = `In "${lessonTitle}" (part of ${chapterTitle}), you explore practical ${course.level.toLowerCase()} techniques in ${course.category} using ${tagsText}.`;

  const bodyText = [
    lead,
    ``,
    `1. Architectural Context:`,
    `Teams shipping real products in ${course.category} encounter edge cases around reliability, maintainability, and latency. Applying structured validation around ${chapterTitle.toLowerCase()} ensures changes remain safe as scale grows.`,
    ``,
    `2. Practical Implementation Pattern:`,
    `Focus on clear separation between domain logic, persistence boundaries, and error handling. Verify assumptions early with deterministic fixtures before promoting builds to staging.`,
  ].join('\n');

  const keyTakeaways = [
    `Explain why ${chapterTitle} matters in production ${course.category} systems.`,
    `Apply ${course.tags?.[0] || course.category} idioms cleanly with minimal complexity.`,
    `Identify common ${course.level.toLowerCase()} pitfalls and add repeatable verification checks.`,
  ];

  const callout = `Engineering Note (${lessonIndex + 1}): Always benchmark edge cases and validate malformed inputs explicitly when working with ${course.tags?.[0] || course.category}.`;

  return {
    lead,
    codeSnippet: snippet,
    keyTakeaways,
    blocks: [
      { id: 'b1', type: 'TEXT', content: bodyText },
      { id: 'b2', type: 'CODE', language: lang, content: snippet },
      { id: 'b3', type: 'CALLOUT', content: callout },
    ],
  };
}

function buildChapterQuiz(course, chapterTitle, chapterOrder) {
  const primaryTag = course.tags?.[0] || course.category;
  const secondaryTag = course.tags?.[1] || course.level;
  const rng = createRng(`quiz:${course.title}:${chapterOrder}`);

  const templates = [
    {
      question: `When implementing concepts from "${chapterTitle}", which practice most improves production reliability with ${primaryTag}?`,
      options: [
        `Enforce strict boundary validation, deterministic error handling, and automated verification checks`,
        `Skip schema validation and rely solely on client-side checks to reduce latency`,
        `Hardcode environment credentials directly inside module source files`,
        `Disable logging and monitoring once initial manual testing succeeds`,
      ],
      correctIndex: 0,
      explanation: `Explicit boundary validation paired with automated verification prevents silent regressions when iterating on ${primaryTag}.`,
    },
    {
      question: `During a technical review of "${course.title}" (${chapterTitle}), how should tradeoffs involving ${secondaryTag} be evaluated?`,
      options: [
        `By adopting the newest library regardless of team maintainability`,
        `By measuring concrete latency, failure modes, and long-term maintenance cost against workload needs`,
        `By duplicating shared logic across every component to avoid abstractions`,
        `By removing automated tests whenever deployment frequency increases`,
      ],
      correctIndex: 1,
      explanation: `Evaluating concrete latency, resilience, and maintenance tradeoffs ensures ${secondaryTag} fits real system requirements.`,
    },
    {
      question: `What is a recommended next step after completing hands-on labs for "${chapterTitle}" in ${course.category}?`,
      options: [
        `Leave configuration parameters undocumented for future engineers`,
        `Expose internal diagnostic stack traces directly in production responses`,
        `Write targeted regression tests covering failure paths and edge-case inputs`,
        `Bypass version-control code reviews on critical infrastructure changes`,
      ],
      correctIndex: 2,
      explanation: `Automated regression coverage for failure scenarios verifies ${chapterTitle} behavior stays intact over time.`,
    },
    {
      question: `Which anti-pattern should be avoided when scaling workflows covered in "${chapterTitle}"?`,
      options: [
        `Keeping functions modular with clear separation of concerns`,
        `Using bounded batch sizes and idempotent retries on transient failures`,
        `Indexing frequently queried attributes to keep lookups fast`,
        `Issuing unbounded N+1 sequential requests inside hot request loops`,
      ],
      correctIndex: 3,
      explanation: `N+1 sequential calls degrade throughput rapidly under load; batching and proper indexing avoid latency spikes.`,
    },
  ];

  // Pick 3 questions deterministically and shuffle option order cleanly while tracking correctOptionIndex
  const chosen = pickN(rng, templates, 3).map((tpl, idx) => {
    const indexedOpts = tpl.options.map((text, optIdx) => ({ text, isCorrect: optIdx === tpl.correctIndex }));
    const rotated = [...indexedOpts];
    const shift = Math.floor(rng() * 4);
    for (let s = 0; s < shift; s++) {
      rotated.push(rotated.shift());
    }
    return {
      id: `q${idx + 1}`,
      question: tpl.question,
      options: rotated.map((o) => o.text),
      correctOptionIndex: rotated.findIndex((o) => o.isCorrect),
      explanation: tpl.explanation,
    };
  });

  return {
    title: `${chapterTitle} — Knowledge Check`,
    passingScore: 70,
    rewardCoins: QUIZ_REWARD_COINS,
    questions: chosen,
  };
}

function buildFinalAssessment(course) {
  const tags = (course.tags && course.tags.length > 0 ? course.tags : [course.category]).slice(0, 3);
  const chapters = course.chapterTitles || [];
  const ch0 = chapters[0] || 'Core Fundamentals';
  const chLast = chapters[chapters.length - 1] || 'Production Capstone';
  const rng = createRng(`final:${course.title}`);

  const pool = [
    {
      question: `Across "${course.title}", how do foundational concepts from "${ch0}" connect to "${chLast}"?`,
      correct: `Strong early modeling and boundary contracts make scaling, testing, and production hardening predictable.`,
      wrongs: [
        `Early architecture choices do not influence later deployment reliability.`,
        `Optimizing premature micro-details replaces the need for clean boundaries.`,
        `Foundational tests are only needed after reaching enterprise traffic.`,
      ],
      explanation: `Clean early modeling and contracts directly reduce operational complexity in later chapters.`,
    },
    {
      question: `When combining ${tags.join(', ')} in a ${course.level.toLowerCase()} ${course.category} project, what is critical before release?`,
      correct: `Validating inputs against explicit schemas, monitoring latency percentiles, and testing failure recovery.`,
      wrongs: [
        `Trusting external network payloads without validation.`,
        `Coupling database credentials directly to frontend bundles.`,
        `Relying exclusively on happy-path manual checks.`,
      ],
      explanation: `Schema validation, observability metrics, and fault recovery checks protect production stability.`,
    },
    {
      question: `Which testing strategy best complements "${course.title}" deliverables?`,
      correct: `Fast unit tests on domain rules combined with integration checks across real API/persistence boundaries.`,
      wrongs: [
        `Only testing UI colors manually before release.`,
        `Mocking every component including trivial utility logic without integration tests.`,
        `Disabling CI checks to deploy hotfixes faster.`,
      ],
      explanation: `Combining focused unit coverage with boundary integration tests balances speed and confidence.`,
    },
    {
      question: `When diagnosing unexpected bottlenecks in ${course.category} systems built with ${tags[0]}, what should come first?`,
      correct: `Measuring structured latency profiles, query plans, or trace spans before changing implementation code.`,
      wrongs: [
        `Rewriting working modules blindly from scratch.`,
        `Increasing server timeouts indefinitely instead of finding root causes.`,
        `Removing error boundaries to silence warning logs.`,
      ],
      explanation: `Instrumentation and measurement pinpoint true bottlenecks before making targeted optimizations.`,
    },
    {
      question: `Which security and maintainability practice is mandatory in "${chLast}" deliverables?`,
      correct: `Enforcing least-privilege access checks server-side and keeping audit logs without leaking secrets.`,
      wrongs: [
        `Evaluating user permissions exclusively inside browser UI components.`,
        `Returning raw database error stacks directly to anonymous clients.`,
        `Committing sandbox API secrets directly into version control.`,
      ],
      explanation: `Server-side authorization and safe telemetry preserve tenant isolation and compliance.`,
    },
  ];

  const questions = pool.map((item, idx) => {
    const entries = [
      { text: item.correct, ok: true },
      ...item.wrongs.map((w) => ({ text: w, ok: false })),
    ];
    const rot = Math.floor(rng() * entries.length);
    for (let s = 0; s < rot; s++) entries.push(entries.shift());
    return {
      id: `fq${idx + 1}`,
      question: item.question,
      options: entries.map((e) => e.text),
      correctOptionIndex: entries.findIndex((e) => e.ok),
      explanation: item.explanation,
    };
  });

  return {
    title: `${course.title} — Final Comprehensive Assessment`,
    passingScore: 75,
    passingPercentage: 75,
    durationMinutes: 45,
    totalQuestions: questions.length,
    instructions: [
      `This comprehensive assessment evaluates mastery across all chapters of "${course.title}".`,
      'You have 45 minutes to answer 5 scenario-based questions.',
      'A minimum score of 75% is required to earn your verified FINAL_ASSESSMENT credential.',
    ],
    questions,
  };
}

function buildLessonTitlesForChapter(chapterTitle, chapterOrder, courseIndex) {
  const count = (chapterOrder + courseIndex) % 2 === 0 ? 3 : 2;
  const base = [
    `Core Concepts of ${chapterTitle}`,
    `Hands-On Implementation: ${chapterTitle}`,
    `Testing, Edge Cases & Production Review: ${chapterTitle}`,
  ];
  return base.slice(0, count);
}

// ── Phase Implementations ─────────────────────────────────────────────────────

async function ensureUsersAndProfiles(sharedPasswordHash) {
  const existingUsers = await prisma.user.findMany({
    select: { id: true, email: true, role: true, isVerified: true, isActive: true, createdAt: true },
  });
  const existingProfiles = await prisma.profile.findMany();
  const profileByUserId = new Map(existingProfiles.map((p) => [p.userId, p]));
  const userByEmail = new Map(existingUsers.map((u) => [u.email.toLowerCase(), u]));
  const qaUserIds = new Set(existingUsers.filter((u) => !isManagedSeedEmail(u.email)).map((u) => u.id));

  const newUsers = [];
  const newProfiles = [];

  // 1. Admins (5 predictable administrative accounts)
  const adminSpecs = [
    { email: 'admin.demo@skillority.app', firstName: 'Omar', lastName: 'Mechergui', bio: 'Platform Super Admin overseeing Skillority curriculum quality, student progression, and employer partnerships.', expertise: ['Platform Governance', 'Curriculum QA', 'Trust & Safety'] },
    { email: 'admin.support@skillority.app', firstName: 'Sarra', lastName: 'Ben Abdallah', bio: 'Learner Support & Community Operations Administrator.', expertise: ['Community Moderation', 'Learner Success'] },
    { email: 'admin.curriculum@skillority.app', firstName: 'Sami', lastName: 'Gharbi', bio: 'Academic Quality Lead reviewing submitted courses and capstone assessments.', expertise: ['Instructional Design', 'Technical Auditing'] },
    { email: 'admin.partnerships@skillority.app', firstName: 'Nadia', lastName: 'Chaabane', bio: 'University & Employer Ecosystem Coordinator across Tunisia and EMEA.', expertise: ['University Relations', 'Career Placement'] },
    { email: 'admin.qa@skillority.app', firstName: 'Tarek', lastName: 'Jaziri', bio: 'Platform Reliability & Content Integrity Administrator.', expertise: ['Quality Assurance', 'Data Integrity'] },
  ];

  const admins = [];
  for (const spec of adminSpecs) {
    let u = userByEmail.get(spec.email);
    if (!u) {
      u = {
        id: detObjectId(`user:${spec.email}`),
        email: spec.email,
        passwordHash: sharedPasswordHash,
        role: 'ADMIN',
        isVerified: true,
        isActive: true,
        tokenVersion: 0,
        createdAt: daysAgo(90),
        updatedAt: daysAgo(1),
      };
      newUsers.push(u);
      userByEmail.set(spec.email, u);
    }
    admins.push(u);
    if (!profileByUserId.has(u.id)) {
      const p = {
        id: detObjectId(`profile:${spec.email}`),
        userId: u.id,
        firstName: spec.firstName,
        lastName: spec.lastName,
        avatar: avatarUrlFor(spec.email),
        bio: `${spec.bio} | Location: Tunis, Tunisia | Languages: Arabic, French, English`,
        skills: spec.expertise,
        interests: ['EdTech', 'Engineering Mentorship'],
        expertise: spec.expertise,
        experience: 'Platform Administration & Engineering Education Operations',
      };
      newProfiles.push(p);
      profileByUserId.set(u.id, p);
    }
  }

  // 2. Companies (target CONFIG.companiesCount, index 0 = recruiter.demo@skillority.app)
  const existingTnCompanies = existingUsers
    .filter((u) => u.role === 'COMPANY' && u.email.endsWith('@skillority.tn'))
    .sort((a, b) => a.email.localeCompare(b.email));

  const recruiterFirstNames = ['Yasmine', 'Mehdi', 'Ines', 'Karim', 'Salma', 'Wassim', 'Meriem', 'Rami', 'Farah', 'Aziz'];
  const recruiterLastNames = ['Trabelsi', 'Ben Ali', 'Ghrab', 'Mansouri', 'Jebali', 'Khelifi', 'Masmoudi', 'Ayari', 'Haddad', 'Rebai'];

  const companies = [];
  let tnCompIdx = 0;
  for (let i = 0; i < CONFIG.companiesCount; i++) {
    const compData = COMPANIES_DATA[i % COMPANIES_DATA.length];
    let u;
    if (i === 0) {
      const email = 'recruiter.demo@skillority.app';
      u = userByEmail.get(email);
      if (!u) {
        u = {
          id: detObjectId(`user:${email}`),
          email,
          passwordHash: sharedPasswordHash,
          role: 'COMPANY',
          isVerified: true,
          isActive: true,
          tokenVersion: 0,
          createdAt: daysAgo(85),
          updatedAt: daysAgo(1),
        };
        newUsers.push(u);
        userByEmail.set(email, u);
      }
      if (!profileByUserId.has(u.id)) {
        const p = {
          id: detObjectId(`profile:${email}`),
          userId: u.id,
          firstName: 'Amira',
          lastName: 'Bouazizi',
          avatar: avatarUrlFor(email),
          bio: `Technical Talent Acquisition Lead at ${compData.companyName} (${compData.location}).`,
          companyName: compData.companyName,
          companyDescription: compData.companyDescription,
          industry: compData.industry,
          companySize: compData.companySize,
          website: compData.website,
          skills: ['Technical Recruiting', 'AI Talent', 'PFE Programs'],
          interests: ['Deep Tech', 'Internship Mentorship'],
          expertise: ['Campus Recruiting', 'Technical Screening'],
        };
        newProfiles.push(p);
        profileByUserId.set(u.id, p);
      }
    } else {
      // Match existing company by profile.companyName first, then sorted @skillority.tn company fallback
      const matchedByCompanyName = existingUsers.find(
        (cand) =>
          cand.role === 'COMPANY' &&
          cand.email.endsWith('@skillority.tn') &&
          profileByUserId.get(cand.id)?.companyName === compData.companyName &&
          !companies.some((added) => added.id === cand.id)
      );
      if (matchedByCompanyName) {
        u = matchedByCompanyName;
      } else if (tnCompIdx < existingTnCompanies.length) {
        while (
          tnCompIdx < existingTnCompanies.length &&
          companies.some((added) => added.id === existingTnCompanies[tnCompIdx].id)
        ) {
          tnCompIdx++;
        }
        u = existingTnCompanies[tnCompIdx++];
      }
      if (!u) {
        const slug = slugEmailPart(compData.companyName);
        const email = `recruiter.${slug}.${i}@skillority.tn`;
        u = userByEmail.get(email);
        if (!u) {
          u = {
            id: detObjectId(`user:${email}`),
            email,
            passwordHash: sharedPasswordHash,
            role: 'COMPANY',
            isVerified: true,
            isActive: true,
            tokenVersion: 0,
            createdAt: daysAgo(80 - (i % 20)),
            updatedAt: daysAgo(2),
          };
          newUsers.push(u);
          userByEmail.set(email, u);
        }
      }
      if (!profileByUserId.has(u.id)) {
        const p = {
          id: detObjectId(`profile:${u.email}`),
          userId: u.id,
          firstName: recruiterFirstNames[i % recruiterFirstNames.length],
          lastName: recruiterLastNames[i % recruiterLastNames.length],
          avatar: avatarUrlFor(u.email),
          bio: `Engineering Hiring & PFE Coordinator at ${compData.companyName} (${compData.location}).`,
          companyName: compData.companyName,
          companyDescription: compData.companyDescription,
          industry: compData.industry,
          companySize: compData.companySize,
          website: compData.website,
          skills: ['Engineering Hiring', 'PFE Supervision'],
          interests: ['Tech Talent', 'Tunisia Ecosystem'],
          expertise: [compData.industry],
        };
        newProfiles.push(p);
        profileByUserId.set(u.id, p);
      }
    }
    companies.push({ user: u, compData });
  }

  // 3. Instructors (target CONFIG.instructorsCount, index 0 = instructor.demo@skillority.app)
  const existingTnInstructors = existingUsers
    .filter((u) => u.role === 'INSTRUCTOR' && u.email.endsWith('@skillority.tn'))
    .sort((a, b) => a.email.localeCompare(b.email));

  const instructors = [];
  const instrDemoEmail = 'instructor.demo@skillority.app';
  let instrDemo = userByEmail.get(instrDemoEmail);
  if (!instrDemo) {
    instrDemo = {
      id: detObjectId(`user:${instrDemoEmail}`),
      email: instrDemoEmail,
      passwordHash: sharedPasswordHash,
      role: 'INSTRUCTOR',
      isVerified: true,
      isActive: true,
      tokenVersion: 0,
      createdAt: daysAgo(88),
      updatedAt: daysAgo(1),
    };
    newUsers.push(instrDemo);
    userByEmail.set(instrDemoEmail, instrDemo);
  }
  instructors.push(instrDemo);

  const instrProfilesToUpdate = [];
  if (!profileByUserId.has(instrDemo.id)) {
    const p = {
      id: detObjectId(`profile:${instrDemoEmail}`),
      userId: instrDemo.id,
      firstName: 'Dr. Karim',
      lastName: 'Mansour',
      avatar: avatarUrlFor(instrDemoEmail),
      bio: `${INSTRUCTOR_BIOS[0]} | Location: Tunis, Tunisia | Languages: Arabic, French, English | Rating: 4.9/5`,
      skills: ['Next.js', 'React', 'TypeScript', 'Node.js', 'Prisma', 'System Design'],
      interests: ['Software Architecture', 'EdTech', 'Technical Mentorship'],
      expertise: ['Full-Stack Web Development', 'Distributed Systems', 'Production TypeScript'],
      experience: '12+ years as Principal Software Architect & University Lecturer (Tunis / Paris)',
    };
    newProfiles.push(p);
    profileByUserId.set(instrDemo.id, p);
  } else {
    const existingP = profileByUserId.get(instrDemo.id);
    if (!String(existingP.bio || '').includes('Location:')) {
      instrProfilesToUpdate.push({
        id: existingP.id,
        data: {
          bio: `${existingP.bio || INSTRUCTOR_BIOS[0]} | Location: Tunis, Tunisia | Languages: Arabic, French, English`,
          experience: existingP.experience || '12+ years as Principal Software Architect & University Lecturer',
        },
      });
    }
  }

  const allFemale = [...TUNISIAN_FIRST_NAMES_FEMALE, ...INTERNATIONAL_FIRST_NAMES_FEMALE];
  const allMale = [...TUNISIAN_FIRST_NAMES_MALE, ...INTERNATIONAL_FIRST_NAMES_MALE];
  const allLast = [...TUNISIAN_LAST_NAMES, ...INTERNATIONAL_LAST_NAMES];

  let tnInstrIdx = 0;
  for (let i = 1; i < CONFIG.instructorsCount; i++) {
    const rng = createRng(`instructor:${i}`);
    let u = existingTnInstructors[tnInstrIdx++];
    const isFemale = rng() < 0.45;
    const isIntl = rng() < 0.28;
    const first = isFemale
      ? pick(rng, isIntl ? INTERNATIONAL_FIRST_NAMES_FEMALE : TUNISIAN_FIRST_NAMES_FEMALE)
      : pick(rng, isIntl ? INTERNATIONAL_FIRST_NAMES_MALE : TUNISIAN_FIRST_NAMES_MALE);
    const last = pick(rng, isIntl ? INTERNATIONAL_LAST_NAMES : TUNISIAN_LAST_NAMES);

    if (!u) {
      const email = `instructor.${slugEmailPart(first)}.${slugEmailPart(last)}.${i}@skillority.tn`;
      u = userByEmail.get(email);
      if (!u) {
        u = {
          id: detObjectId(`user:${email}`),
          email,
          passwordHash: sharedPasswordHash,
          role: 'INSTRUCTOR',
          isVerified: true,
          isActive: true,
          tokenVersion: 0,
          createdAt: daysAgo(75 - (i % 30)),
          updatedAt: daysAgo(2),
        };
        newUsers.push(u);
        userByEmail.set(email, u);
      }
    }
    instructors.push(u);

    const loc = isIntl
      ? pick(rng, INSTRUCTOR_LOCATIONS.filter((l) => !l.includes('Tunisia')))
      : pick(rng, INSTRUCTOR_LOCATIONS.slice(0, 5));
    const langs = pick(rng, LANGUAGE_PROFILES);
    const baseBio = INSTRUCTOR_BIOS[i % INSTRUCTOR_BIOS.length];
    const baseExp = INSTRUCTOR_EXPERIENCES[i % INSTRUCTOR_EXPERIENCES.length];

    if (!profileByUserId.has(u.id)) {
      const skills = pickN(rng, SKILLS_POOL, 6);
      const p = {
        id: detObjectId(`profile:${u.email}`),
        userId: u.id,
        firstName: first,
        lastName: last,
        avatar: avatarUrlFor(u.email),
        bio: `${baseBio} | Location: ${loc} | Languages: ${langs}`,
        skills,
        interests: pickN(rng, SKILLS_POOL, 3),
        expertise: skills.slice(0, 3),
        experience: `${baseExp} (${loc})`,
      };
      newProfiles.push(p);
      profileByUserId.set(u.id, p);
    } else {
      const existingP = profileByUserId.get(u.id);
      if (!String(existingP.bio || '').includes('Location:')) {
        instrProfilesToUpdate.push({
          id: existingP.id,
          data: {
            bio: `${existingP.bio || baseBio} | Location: ${loc} | Languages: ${langs}`,
            experience: existingP.experience || `${baseExp} (${loc})`,
          },
        });
      }
    }
  }

  // 4. Students (target CONFIG.studentsCount, index 0 = student.demo@skillority.app)
  const existingTnStudents = existingUsers
    .filter((u) => u.role === 'STUDENT' && u.email.endsWith('@skillority.tn'))
    .sort((a, b) => a.email.localeCompare(b.email));

  const students = [];
  const studDemoEmail = 'student.demo@skillority.app';
  let studDemo = userByEmail.get(studDemoEmail);
  if (!studDemo) {
    studDemo = {
      id: detObjectId(`user:${studDemoEmail}`),
      email: studDemoEmail,
      passwordHash: sharedPasswordHash,
      role: 'STUDENT',
      isVerified: true,
      isActive: true,
      tokenVersion: 0,
      createdAt: daysAgo(86),
      updatedAt: daysAgo(1),
    };
    newUsers.push(studDemo);
    userByEmail.set(studDemoEmail, studDemo);
  }
  students.push(studDemo);

  const studentProfilesToUpdate = [];
  if (!profileByUserId.has(studDemo.id)) {
    const p = {
      id: detObjectId(`profile:${studDemoEmail}`),
      userId: studDemo.id,
      firstName: 'Nour',
      lastName: 'Ben Salem',
      avatar: avatarUrlFor(studDemoEmail),
      bio: `${STUDENT_BIOS[0]} | Location: Tunis, Tunisia | Languages: Arabic, French, English | Level: Intermediate`,
      skills: ['JavaScript', 'TypeScript', 'React', 'Next.js', 'Node.js', 'Prisma', 'MongoDB', 'Git & GitHub', 'Docker'],
      university: UNIVERSITIES[0].name,
      major: 'Software Engineering',
      graduationYear: 2026,
      interests: ['Full-Stack Web', 'System Design', 'AI Engineering'],
      learningGoals: `Level: Intermediate | Location: Tunis, Tunisia | Languages: Arabic, French, English | Goal: ${CAREER_OBJECTIVES[0]}`,
      experience: 'Full-Stack PFE candidate & campus hackathon finalist (2025-2026)',
    };
    newProfiles.push(p);
    profileByUserId.set(studDemo.id, p);
  } else {
    const existingP = profileByUserId.get(studDemo.id);
    if (!String(existingP.learningGoals || '').includes('Languages:')) {
      studentProfilesToUpdate.push({
        id: existingP.id,
        data: {
          bio: existingP.bio || `${STUDENT_BIOS[0]} | Location: Tunis, Tunisia | Languages: Arabic, French, English`,
          learningGoals: `Level: Intermediate | Location: Tunis, Tunisia | Languages: Arabic, French, English | Goal: ${CAREER_OBJECTIVES[0]}`,
          experience: existingP.experience || 'Full-Stack PFE candidate & open-source contributor',
        },
      });
    }
  }

  let tnStudIdx = 0;
  for (let i = 1; i < CONFIG.studentsCount; i++) {
    const rng = createRng(`student:${i}`);
    let u = existingTnStudents[tnStudIdx++];
    const isFemale = rng() < 0.48;
    const isIntl = rng() < 0.16; // ~84% Tunisian, ~16% international diversity
    const first = isFemale
      ? pick(rng, isIntl ? INTERNATIONAL_FIRST_NAMES_FEMALE : TUNISIAN_FIRST_NAMES_FEMALE)
      : pick(rng, isIntl ? INTERNATIONAL_FIRST_NAMES_MALE : TUNISIAN_FIRST_NAMES_MALE);
    const last = pick(rng, isIntl ? INTERNATIONAL_LAST_NAMES : TUNISIAN_LAST_NAMES);

    if (!u) {
      const email = `student.${slugEmailPart(first)}.${slugEmailPart(last)}.${i}@skillority.tn`;
      u = userByEmail.get(email);
      if (!u) {
        u = {
          id: detObjectId(`user:${email}`),
          email,
          passwordHash: sharedPasswordHash,
          role: 'STUDENT',
          isVerified: true,
          isActive: true,
          tokenVersion: 0,
          createdAt: daysAgo(70 - (i % 55)),
          updatedAt: daysAgo(1),
        };
        newUsers.push(u);
        userByEmail.set(email, u);
      }
    }
    students.push(u);

    const uniPool = isIntl ? UNIVERSITIES.filter((x) => !x.isTunisian) : UNIVERSITIES.filter((x) => x.isTunisian);
    const uni = pick(rng, uniPool.length ? uniPool : UNIVERSITIES);
    const loc = isIntl
      ? pick(rng, STUDENT_LOCATIONS.slice(10))
      : pick(rng, STUDENT_LOCATIONS.slice(0, 10));
    const langs = pick(rng, LANGUAGE_PROFILES);
    const level = i % 10 < 4 ? 'Beginner' : i % 10 < 8 ? 'Intermediate' : 'Advanced';
    const objective = CAREER_OBJECTIVES[i % CAREER_OBJECTIVES.length];
    const baseBio = STUDENT_BIOS[i % STUDENT_BIOS.length];

    if (!profileByUserId.has(u.id)) {
      const skillCount = level === 'Beginner' ? 4 : level === 'Intermediate' ? 7 : 10;
      const p = {
        id: detObjectId(`profile:${u.email}`),
        userId: u.id,
        firstName: first,
        lastName: last,
        avatar: avatarUrlFor(u.email),
        bio: `${baseBio} | Location: ${loc} | Languages: ${langs}`,
        skills: pickN(rng, SKILLS_POOL, skillCount),
        university: uni.name,
        major: MAJORS[i % MAJORS.length],
        graduationYear: 2025 + (i % 4),
        interests: pickN(rng, SKILLS_POOL, 3),
        learningGoals: `Level: ${level} | Location: ${loc} | Languages: ${langs} | Goal: ${objective}`,
        experience:
          level === 'Advanced'
            ? `2 internships & production open-source experience (${loc})`
            : level === 'Intermediate'
            ? `Academic capstone projects & summer coding bootcamps (${uni.name})`
            : `Building foundational engineering portfolio at ${uni.name}`,
      };
      newProfiles.push(p);
      profileByUserId.set(u.id, p);
    } else {
      const existingP = profileByUserId.get(u.id);
      if (!String(existingP.learningGoals || '').includes('Languages:')) {
        studentProfilesToUpdate.push({
          id: existingP.id,
          data: {
            bio: existingP.bio || `${baseBio} | Location: ${loc} | Languages: ${langs}`,
            learningGoals: `Level: ${level} | Location: ${loc} | Languages: ${langs} | Goal: ${objective}`,
            experience:
              existingP.experience ||
              (level === 'Advanced'
                ? `Summer engineering internships & hackathon finalist (${loc})`
                : `Active ${level.toLowerCase()} learner at ${existingP.university || uni.name}`),
          },
        });
      }
    }
  }

  // Ensure every existing user (if any edge case) keeps profile intact
  void allFemale;
  void allMale;
  void allLast;

  const usersCreated = await createManyChunked(prisma.user, newUsers);
  const profilesCreated = await createManyChunked(prisma.profile, newProfiles);
  const profileUpdates = [...instrProfilesToUpdate, ...studentProfilesToUpdate];
  const profilesUpdated = await runBatched(profileUpdates, CONFIG.concurrency, (item) =>
    prisma.profile.update({ where: { id: item.id }, data: item.data })
  );

  return {
    admins,
    companies: companies.map((c) => c.user),
    companyPairs: companies,
    instructors,
    students,
    studDemo,
    instrDemo,
    recruiterDemo: companies[0].user,
    adminDemo: admins[0],
    qaUserIds,
    counts: { usersCreated, profilesCreated, profilesUpdated },
  };
}

async function ensureCareerPathsAndGoals(students, studDemo) {
  const existingPaths = await prisma.careerPath.findMany();
  const pathBySlug = new Map(existingPaths.map((p) => [p.slug, p]));

  const newPaths = [];
  for (const cp of INITIAL_CAREER_PATHS) {
    if (!pathBySlug.has(cp.slug)) {
      const obj = {
        id: detObjectId(`careerPath:${cp.slug}`),
        title: cp.title,
        slug: cp.slug,
        description: cp.description,
        category: cp.category,
        industry: cp.industry || 'Software & Technology',
        difficultyLevel: cp.difficultyLevel || 'Intermediate',
        estimatedDuration: cp.estimatedDuration || '3-6 months',
        requiredSkills: cp.requiredSkills || [],
        recommendedSkills: cp.recommendedSkills || [],
        optionalSkills: cp.optionalSkills || [],
        learningResources: cp.learningResources || [],
        recommendedCourseIds: cp.recommendedCourseIds || [],
        relatedCareerSlugs: cp.relatedCareerSlugs || [],
        salaryRange: cp.salaryRange || null,
        jobOutlook: cp.jobOutlook || null,
        employmentOpportunities: cp.employmentOpportunities || [],
        isActive: cp.isActive ?? true,
      };
      newPaths.push(obj);
      pathBySlug.set(cp.slug, obj);
    }
  }

  const pathsCreated = await createManyChunked(prisma.careerPath, newPaths);
  const allPaths = Array.from(pathBySlug.values());

  const existingGoals = await prisma.studentCareerGoal.findMany({
    select: { studentId: true, careerPathId: true },
  });
  const goalKeySet = new Set(existingGoals.map((g) => `${g.studentId}:${g.careerPathId}`));
  const studentsWithAnyGoal = new Set(existingGoals.map((g) => g.studentId));

  const newGoals = [];
  // Ensure student.demo has a primary goal (full-stack-developer)
  const fsPath = pathBySlug.get('full-stack-developer') || allPaths[0];
  if (fsPath && !goalKeySet.has(`${studDemo.id}:${fsPath.id}`)) {
    newGoals.push({
      id: detObjectId(`goal:${studDemo.id}:${fsPath.id}`),
      studentId: studDemo.id,
      careerPathId: fsPath.id,
      isPrimary: true,
      targetDate: daysAhead(120),
      notes: 'Targeting a 2026 PFE Full-Stack engineering placement.',
    });
    goalKeySet.add(`${studDemo.id}:${fsPath.id}`);
    studentsWithAnyGoal.add(studDemo.id);
  }

  for (let i = 1; i < students.length; i++) {
    const stu = students[i];
    // Leave ~20% exploratory students without a career goal
    if (i % 5 === 0 || studentsWithAnyGoal.has(stu.id)) continue;
    const rng = createRng(`goal:${stu.email}`);
    const pickedPaths = pickN(rng, allPaths, rng() < 0.35 ? 2 : 1);
    pickedPaths.forEach((cp, idx) => {
      const k = `${stu.id}:${cp.id}`;
      if (!goalKeySet.has(k)) {
        newGoals.push({
          id: detObjectId(`goal:${k}`),
          studentId: stu.id,
          careerPathId: cp.id,
          isPrimary: idx === 0,
          targetDate: daysAhead(90 + (i % 120)),
          notes: idx === 0 ? 'Primary career specialization roadmap' : 'Secondary interdisciplinary interest',
        });
        goalKeySet.add(k);
        studentsWithAnyGoal.add(stu.id);
      }
    });
  }

  const goalsCreated = await createManyChunked(prisma.studentCareerGoal, newGoals);
  return { careerPaths: allPaths, pathsCreated, goalsCreated };
}

async function ensureCurriculum(instructors, instrDemo, qaUserIds) {
  const existingCourses = await prisma.course.findMany({
    include: {
      chapters: {
        orderBy: { order: 'asc' },
        include: { lessons: { orderBy: { order: 'asc' } } },
      },
    },
  });

  // Preserve non-seed QA courses completely untouched
  const seededCourses = existingCourses.filter((c) => !qaUserIds.has(c.instructorId));
  const courseByTitle = new Map(seededCourses.map((c) => [c.title, c]));

  const instructorCourseCounts = new Map(instructors.map((i) => [i.id, 0]));
  for (const c of seededCourses) {
    if (instructorCourseCounts.has(c.instructorId)) {
      instructorCourseCounts.set(c.instructorId, instructorCourseCounts.get(c.instructorId) + 1);
    }
  }

  // Count how many non-PUBLISHED statuses instrDemo already owns
  const instrDemoCourses = seededCourses.filter((c) => c.instructorId === instrDemo.id);
  let instrDemoHasPending = instrDemoCourses.some((c) => c.status === 'PENDING_REVIEW');
  let instrDemoHasDraft = instrDemoCourses.some((c) => c.status === 'DRAFT');

  const targetDefs = COURSE_DEFINITIONS.slice(0, CONFIG.coursesCount);
  const newCourseRows = [];
  const courseUpdates = [];
  const newChapterRows = [];
  const chapterUpdates = [];
  const newLessonRows = [];
  const lessonUpdates = [];

  // Pool of seeded instructors with 0 courses right now so 100% of seeded instructors teach >= 1 course
  const zeroCourseInstructors = instructors.filter((inst) => (instructorCourseCounts.get(inst.id) || 0) === 0);
  let zeroPtr = 0;

  for (let idx = 0; idx < targetDefs.length; idx++) {
    const cDef = targetDefs[idx];
    let course = courseByTitle.get(cDef.title);

    if (!course) {
      let assignedInstr;
      let status = 'PUBLISHED';
      let reviewNote = null;

      if (!instrDemoHasPending) {
        assignedInstr = instrDemo;
        status = 'PENDING_REVIEW';
        reviewNote = 'Submitted curriculum and practical benchmarks for admin pedagogical QA review.';
        instrDemoHasPending = true;
      } else if (!instrDemoHasDraft) {
        assignedInstr = instrDemo;
        status = 'DRAFT';
        instrDemoHasDraft = true;
      } else if (zeroPtr < zeroCourseInstructors.length) {
        assignedInstr = zeroCourseInstructors[zeroPtr++];
        // Give varied workflow statuses across new catalog courses
        const mod = idx % 15;
        if (mod === 1) status = 'APPROVED';
        else if (mod === 5) status = 'PENDING_REVIEW';
        else if (mod === 9) status = 'DRAFT';
        else if (mod === 12) {
          status = 'REJECTED';
          reviewNote = 'Please expand Chapter 3 labs with error-handling walkthroughs before re-submitting.';
        } else if (mod === 14) status = 'ARCHIVED';
        else status = 'PUBLISHED';
      } else {
        assignedInstr = instructors[idx % instructors.length];
        const mod = idx % 12;
        if (mod === 2) status = 'APPROVED';
        else if (mod === 6) status = 'PENDING_REVIEW';
        else if (mod === 10) status = 'DRAFT';
        else if (mod === 11) status = 'ARCHIVED';
        else status = 'PUBLISHED';
      }

      instructorCourseCounts.set(assignedInstr.id, (instructorCourseCounts.get(assignedInstr.id) || 0) + 1);

      const finalAssessment = buildFinalAssessment(cDef);
      const courseId = detObjectId(`course:${cDef.title}`);
      course = {
        id: courseId,
        instructorId: assignedInstr.id,
        title: cDef.title,
        description: cDef.description,
        thumbnail: cDef.thumbnail,
        category: cDef.category,
        level: cDef.level,
        tags: cDef.tags,
        status,
        reviewNote,
        finalAssessment,
        createdAt: daysAgo(65 - (idx % 45)),
        updatedAt: daysAgo(3),
        chapters: [],
      };
      newCourseRows.push({
        id: course.id,
        instructorId: course.instructorId,
        title: course.title,
        description: course.description,
        thumbnail: course.thumbnail,
        category: course.category,
        level: course.level,
        tags: course.tags,
        status: course.status,
        reviewNote: course.reviewNote,
        finalAssessment: course.finalAssessment,
        createdAt: course.createdAt,
        updatedAt: course.updatedAt,
      });
      courseByTitle.set(course.title, course);
    } else {
      const fa = course.finalAssessment;
      const needsFinalUpgrade =
        !fa ||
        !Array.isArray(fa.questions) ||
        fa.questions.length < 5 ||
        fa.totalQuestions !== fa.questions.length ||
        fa.passingPercentage !== 75;
      if (needsFinalUpgrade) {
        const nextFa = buildFinalAssessment(cDef);
        course.finalAssessment = nextFa;
        courseUpdates.push({ id: course.id, data: { finalAssessment: nextFa } });
      }
    }

    // Reconcile Chapters (orders 0..cDef.chapterTitles.length - 1)
    const chapterByOrder = new Map((course.chapters || []).map((ch) => [ch.order, ch]));
    const chaptersList = [];

    for (let order = 0; order < cDef.chapterTitles.length; order++) {
      const chTitle = cDef.chapterTitles[order];
      const expectedFree = order <= FREE_CHAPTER_LIMIT;
      const expectedCost = expectedFree ? 0 : PAID_CHAPTER_COST;
      let ch = chapterByOrder.get(order);

      if (!ch) {
        const chId = detObjectId(`chapter:${course.id}:${order}`);
        const quiz = buildChapterQuiz(cDef, chTitle, order);
        ch = {
          id: chId,
          courseId: course.id,
          title: chTitle,
          order,
          isFree: expectedFree,
          coinsCost: expectedCost,
          quiz,
          createdAt: daysAgo(60 - (idx % 40)),
          updatedAt: daysAgo(2),
          lessons: [],
        };
        newChapterRows.push({
          id: ch.id,
          courseId: ch.courseId,
          title: ch.title,
          order: ch.order,
          isFree: ch.isFree,
          coinsCost: ch.coinsCost,
          quiz: ch.quiz,
          createdAt: ch.createdAt,
          updatedAt: ch.updatedAt,
        });
        chapterByOrder.set(order, ch);

        const lessonTitles = buildLessonTitlesForChapter(chTitle, order, idx);
        lessonTitles.forEach((lTitle, lOrder) => {
          const content = buildLessonPayload(cDef, chTitle, lTitle, lOrder);
          const lObj = {
            id: detObjectId(`lesson:${ch.id}:${lOrder}`),
            chapterId: ch.id,
            title: lTitle,
            content,
            order: lOrder,
            duration: 12 + ((idx + order * 3 + lOrder * 5) % 20),
            createdAt: ch.createdAt,
            updatedAt: ch.updatedAt,
          };
          newLessonRows.push(lObj);
          ch.lessons.push(lObj);
        });
      } else {
        const existingQuiz = ch.quiz;
        const needsQuizUpgrade =
          ch.isFree !== expectedFree ||
          ch.coinsCost !== expectedCost ||
          !existingQuiz ||
          existingQuiz.rewardCoins !== QUIZ_REWARD_COINS ||
          !Array.isArray(existingQuiz.questions) ||
          existingQuiz.questions.length < 3;

        if (needsQuizUpgrade) {
          const nextQuiz = buildChapterQuiz(cDef, ch.title || chTitle, order);
          ch.isFree = expectedFree;
          ch.coinsCost = expectedCost;
          ch.quiz = nextQuiz;
          chapterUpdates.push({
            id: ch.id,
            data: { isFree: expectedFree, coinsCost: expectedCost, quiz: nextQuiz },
          });
        }

        // Upgrade existing lessons lacking structured UI fields (lead / codeSnippet / keyTakeaways / blocks[].content)
        const existingLessons = ch.lessons || [];
        if (existingLessons.length === 0) {
          const lessonTitles = buildLessonTitlesForChapter(ch.title || chTitle, order, idx);
          lessonTitles.forEach((lTitle, lOrder) => {
            const content = buildLessonPayload(cDef, ch.title || chTitle, lTitle, lOrder);
            const lObj = {
              id: detObjectId(`lesson:${ch.id}:${lOrder}`),
              chapterId: ch.id,
              title: lTitle,
              content,
              order: lOrder,
              duration: 14 + ((idx + order + lOrder * 4) % 18),
              createdAt: ch.createdAt || daysAgo(30),
              updatedAt: ch.updatedAt || daysAgo(2),
            };
            newLessonRows.push(lObj);
            existingLessons.push(lObj);
          });
        } else {
          for (const lesson of existingLessons) {
            const c = lesson.content;
            const needsLessonUpgrade =
              !c ||
              !c.lead ||
              !c.codeSnippet ||
              !Array.isArray(c.keyTakeaways) ||
              c.keyTakeaways.length === 0 ||
              !Array.isArray(c.blocks) ||
              c.blocks[0]?.type !== 'TEXT' ||
              !c.blocks[0]?.content;
            if (needsLessonUpgrade) {
              const rich = buildLessonPayload(cDef, ch.title || chTitle, lesson.title, lesson.order);
              lesson.content = rich;
              lessonUpdates.push({ id: lesson.id, data: { content: rich } });
            }
          }
        }
      }
      chaptersList.push(ch);
    }
    course.chapters = chaptersList.sort((a, b) => a.order - b.order);
  }

  const coursesCreated = await createManyChunked(prisma.course, newCourseRows);
  const chaptersCreated = await createManyChunked(prisma.chapter, newChapterRows);
  const lessonsCreated = await createManyChunked(prisma.lesson, newLessonRows);
  const coursesUpdated = await runBatched(courseUpdates, CONFIG.concurrency, (u) =>
    prisma.course.update({ where: { id: u.id }, data: u.data })
  );
  const chaptersUpdated = await runBatched(chapterUpdates, CONFIG.concurrency, (u) =>
    prisma.chapter.update({ where: { id: u.id }, data: u.data })
  );
  const lessonsUpdated = await runBatched(lessonUpdates, CONFIG.concurrency, (u) =>
    prisma.lesson.update({ where: { id: u.id }, data: u.data })
  );

  const allSeededCourses = targetDefs.map((d) => courseByTitle.get(d.title)).filter(Boolean);
  return {
    allSeededCourses,
    newlyCreatedCourseIds: new Set(newCourseRows.map((c) => c.id)),
    counts: {
      coursesCreated,
      coursesUpdated,
      chaptersCreated,
      chaptersUpdated,
      lessonsCreated,
      lessonsUpdated,
    },
  };
}

async function syncCareerPathRecommendedCourses(careerPaths, allSeededCourses) {
  const published = allSeededCourses.filter((c) => c.status === 'PUBLISHED');
  let updated = 0;

  for (const cp of careerPaths) {
    const reqSkillsLower = (Array.isArray(cp.requiredSkills) ? cp.requiredSkills : []).map((s) =>
      String(s).toLowerCase()
    );
    const matching = published
      .filter((c) => {
        if (c.category === cp.category) return true;
        return (c.tags || []).some((t) => reqSkillsLower.some((rs) => rs.includes(t.toLowerCase())));
      })
      .slice(0, 6)
      .map((c) => c.id);

    const fallbackIds = matching.length >= 3 ? matching : published.slice(0, 5).map((c) => c.id);
    const existingSet = new Set(cp.recommendedCourseIds || []);
    const same =
      fallbackIds.length > 0 &&
      existingSet.size >= Math.min(4, fallbackIds.length) &&
      fallbackIds.every((id) => existingSet.has(id));

    if (!same && fallbackIds.length > 0) {
      await prisma.careerPath.update({
        where: { id: cp.id },
        data: { recommendedCourseIds: fallbackIds },
      });
      updated++;
    }
  }
  return updated;
}

async function ensureLearningActivityAndUnlocks(students, studDemo, allSeededCourses, newlyCreatedCourseIds) {
  const publishedCourses = allSeededCourses.filter((c) => c.status === 'PUBLISHED');
  const existingEnrollments = await prisma.enrollment.findMany();
  const enrollmentByKey = new Map(existingEnrollments.map((e) => [`${e.userId}:${e.courseId}`, e]));

  const existingQuizAttempts = await prisma.quizAttempt.findMany({
    select: { userId: true, chapterId: true },
  });
  const quizKeySet = new Set(existingQuizAttempts.map((q) => `${q.userId}:${q.chapterId}`));

  const existingAssessments = await prisma.assessmentAttempt.findMany({
    select: { userId: true, courseId: true, certificateIssued: true },
  });
  const assessmentKeySet = new Set(existingAssessments.map((a) => `${a.userId}:${a.courseId}`));

  const existingCerts = await prisma.certificate.findMany({
    select: { recipientId: true, courseId: true, type: true, credentialId: true },
  });
  const certKeySet = new Set(existingCerts.map((c) => `${c.recipientId}:${c.courseId}:${c.type}`));
  const credentialIdSet = new Set(existingCerts.map((c) => c.credentialId));

  // Track which students already have enrollments
  const studentEnrollmentCount = new Map(students.map((s) => [s.id, 0]));
  for (const e of existingEnrollments) {
    if (studentEnrollmentCount.has(e.userId)) {
      studentEnrollmentCount.set(e.userId, studentEnrollmentCount.get(e.userId) + 1);
    }
  }

  const newEnrollments = [];
  const enrollmentUpdates = [];
  const newQuizAttempts = [];
  const newAssessments = [];
  const newCertificates = [];
  const newlyUnlockedChaptersByUser = new Map(); // userId -> Array<{ courseId, courseTitle, chapterId, chapterTitle }>

  const recordUnlock = (userId, course, chapter) => {
    if (!newlyUnlockedChaptersByUser.has(userId)) newlyUnlockedChaptersByUser.set(userId, []);
    newlyUnlockedChaptersByUser.get(userId).push({
      courseId: course.id,
      courseTitle: course.title,
      chapterId: chapter.id,
      chapterTitle: chapter.title,
    });
  };

  // Ensure student.demo has 5 enrollments (on fresh DB) + 1 real paid Chapter 6 unlocked for wallet consistency
  if ((studentEnrollmentCount.get(studDemo.id) || 0) === 0 && publishedCourses.length >= 5) {
    const demoTargets = [
      { course: publishedCourses[0], pct: 100 },
      { course: publishedCourses[1], pct: 100 },
      { course: publishedCourses[2], pct: 65 },
      { course: publishedCourses[3], pct: 30 },
      { course: publishedCourses[4], pct: 30 },
    ];
    for (const dt of demoTargets) {
      const chs = dt.course.chapters || [];
      const allLessons = chs.flatMap((ch) => ch.lessons || []);
      const takeCount = Math.max(1, Math.round((allLessons.length * dt.pct) / 100));
      const completedLessonIds = dt.pct === 100 ? allLessons.map((l) => l.id) : allLessons.slice(0, takeCount).map((l) => l.id);
      const paidCh6 = chs.find((ch) => ch.order === 6);
      const freeIds = chs.filter((ch) => ch.isFree).map((ch) => ch.id);
      const unlockedChapterIds = dt.pct >= 65 && paidCh6 ? [...freeIds, paidCh6.id] : freeIds;
      if (dt.pct >= 65 && paidCh6) recordUnlock(studDemo.id, dt.course, paidCh6);

      const e = {
        id: detObjectId(`enrollment:${studDemo.id}:${dt.course.id}`),
        userId: studDemo.id,
        courseId: dt.course.id,
        completedLessonIds,
        unlockedChapterIds,
        progressPercent: dt.pct,
        isCompleted: dt.pct === 100,
        completedAt: dt.pct === 100 ? daysAgo(12) : null,
        createdAt: daysAgo(40),
        updatedAt: daysAgo(2),
      };
      newEnrollments.push(e);
      enrollmentByKey.set(`${e.userId}:${e.courseId}`, e);
      studentEnrollmentCount.set(studDemo.id, (studentEnrollmentCount.get(studDemo.id) || 0) + 1);

      if (dt.pct === 100) {
        for (const ch of chs.slice(0, 5)) {
          const qk = `${studDemo.id}:${ch.id}`;
          if (!quizKeySet.has(qk)) {
            newQuizAttempts.push({
              id: detObjectId(`quiz:${qk}`),
              userId: studDemo.id,
              chapterId: ch.id,
              score: 90,
              passed: true,
              coinsAwarded: QUIZ_REWARD_COINS,
              answers: { q1: 0, q2: 1, q3: 2 },
              createdAt: daysAgo(15),
            });
            quizKeySet.add(qk);
          }
        }
        const ak = `${studDemo.id}:${dt.course.id}`;
        if (!assessmentKeySet.has(ak)) {
          newAssessments.push({
            id: detObjectId(`assess:${ak}`),
            userId: studDemo.id,
            courseId: dt.course.id,
            score: 92,
            passed: true,
            certificateIssued: true,
            createdAt: daysAgo(12),
          });
          assessmentKeySet.add(ak);
        }
        for (const cType of ['COURSE_COMPLETION', 'FINAL_ASSESSMENT']) {
          const ck = `${studDemo.id}:${dt.course.id}:${cType}`;
          const credId = `SKILL-CERT-2026-${detObjectId(ck).slice(0, 8).toUpperCase()}`;
          if (!certKeySet.has(ck) && !credentialIdSet.has(credId)) {
            newCertificates.push({
              id: detObjectId(`cert:${ck}`),
              recipientId: studDemo.id,
              courseId: dt.course.id,
              type: cType,
              credentialId: credId,
              issuedAt: daysAgo(12),
            });
            certKeySet.add(ck);
            credentialIdSet.add(credId);
          }
        }
      }
    }
  } else {
    // Reconcile existing student.demo enrollments so it holds 1 real paid Chapter 6 unlock if none yet
    const courseById = new Map(allSeededCourses.map((c) => [c.id, c]));
    const demoEnrollments = existingEnrollments.filter((e) => e.userId === studDemo.id);
    const hasRealPaidUnlock = demoEnrollments.some((e) => {
      const c = courseById.get(e.courseId);
      if (!c) return false;
      const paidIds = new Set((c.chapters || []).filter((ch) => !ch.isFree).map((ch) => ch.id));
      return (e.unlockedChapterIds || []).some((id) => paidIds.has(id));
    });
    if (!hasRealPaidUnlock) {
      for (const e of demoEnrollments) {
        const c = courseById.get(e.courseId);
        const ch6 = c?.chapters?.find((ch) => ch.order === 6);
        if (ch6) {
          const updatedIds = Array.from(new Set([...(e.unlockedChapterIds || []), ch6.id]));
          enrollmentUpdates.push({ id: e.id, data: { unlockedChapterIds: updatedIds } });
          e.unlockedChapterIds = updatedIds;
          recordUnlock(studDemo.id, c, ch6);
          break;
        }
      }
    }
  }

  // Fresh-DB baseline enrollments across students (leaving ~15% at 0 enrollments = inactive / exploratory)
  const freshStudentMode = existingEnrollments.length < 100;
  if (freshStudentMode) {
    for (let sIdx = 1; sIdx < students.length; sIdx++) {
      // Leave ~15% never enrolled
      if (sIdx % 7 === 0) continue;
      const stu = students[sIdx];
      const rng = createRng(`enroll:${stu.email}`);
      const enrollCount = sIdx % 11 === 0 ? 4 : rng() < 0.45 ? 3 : rng() < 0.7 ? 2 : 1;
      // Bias toward first 25 courses (popular) while giving some niche courses 1-4 enrollments
      const chosen = [];
      for (let k = 0; k < enrollCount; k++) {
        const c =
          rng() < 0.55
            ? publishedCourses[Math.floor(rng() * Math.min(25, publishedCourses.length))]
            : publishedCourses[Math.floor(rng() * publishedCourses.length)];
        if (c && !chosen.some((x) => x.id === c.id)) chosen.push(c);
      }
      for (const c of chosen) {
        const key = `${stu.id}:${c.id}`;
        if (enrollmentByKey.has(key)) continue;
        const pct = sIdx % 5 === 0 ? 100 : Math.floor(rng() * 8) * 10 + 15;
        const chs = c.chapters || [];
        const lessons = chs.flatMap((ch) => ch.lessons || []);
        const compCount = pct === 100 ? lessons.length : Math.min(lessons.length, Math.round((lessons.length * pct) / 100));
        const paidCh6 = chs.find((ch) => ch.order === 6);
        const freeIds = chs.filter((ch) => ch.isFree).map((ch) => ch.id);
        const unlocked = pct >= 70 && paidCh6 && sIdx % 6 === 0 ? [...freeIds, paidCh6.id] : freeIds;
        if (unlocked.length > freeIds.length && paidCh6) recordUnlock(stu.id, c, paidCh6);

        const eObj = {
          id: detObjectId(`enrollment:${key}`),
          userId: stu.id,
          courseId: c.id,
          completedLessonIds: lessons.slice(0, compCount).map((l) => l.id),
          unlockedChapterIds: unlocked,
          progressPercent: pct,
          isCompleted: pct === 100,
          completedAt: pct === 100 ? daysAgo(5 + (sIdx % 25)) : null,
          createdAt: daysAgo(50 - (sIdx % 30)),
          updatedAt: daysAgo(2),
        };
        newEnrollments.push(eObj);
        enrollmentByKey.set(key, eObj);
        studentEnrollmentCount.set(stu.id, (studentEnrollmentCount.get(stu.id) || 0) + 1);
      }
    }
  } else {
    // Existing-DB enrichment: enroll active students into newly created PUBLISHED courses (so new courses have varied enrollments)
    const activeStudents = students.filter((s, idx) => idx > 0 && (studentEnrollmentCount.get(s.id) || 0) > 0);
    const newPublished = publishedCourses.filter((c) => newlyCreatedCourseIds.has(c.id));

    newPublished.forEach((course, nIdx) => {
      const targetEnrollments = nIdx % 5 === 0 ? 18 : nIdx % 3 === 0 ? 8 : 3;
      const rng = createRng(`newCourseEnroll:${course.id}`);
      const pool = pickN(rng, activeStudents, targetEnrollments);
      for (let pIdx = 0; pIdx < pool.length; pIdx++) {
        const stu = pool[pIdx];
        const key = `${stu.id}:${course.id}`;
        if (enrollmentByKey.has(key)) continue;

        const isCompleted = pIdx % 4 === 0;
        const pct = isCompleted ? 100 : 20 + ((pIdx * 20) % 70);
        const chs = course.chapters || [];
        const allLessons = chs.flatMap((ch) => ch.lessons || []);
        const compCount = isCompleted
          ? allLessons.length
          : Math.min(allLessons.length, Math.max(1, Math.round((allLessons.length * pct) / 100)));
        const freeIds = chs.filter((ch) => ch.isFree).map((ch) => ch.id);

        const eObj = {
          id: detObjectId(`enrollment:${key}`),
          userId: stu.id,
          courseId: course.id,
          completedLessonIds: allLessons.slice(0, compCount).map((l) => l.id),
          unlockedChapterIds: freeIds,
          progressPercent: pct,
          isCompleted,
          completedAt: isCompleted ? daysAgo(4 + pIdx) : null,
          createdAt: daysAgo(28 - (pIdx % 14)),
          updatedAt: daysAgo(2),
        };
        newEnrollments.push(eObj);
        enrollmentByKey.set(key, eObj);

        if (isCompleted) {
          for (const ch of chs.slice(0, 4)) {
            const qk = `${stu.id}:${ch.id}`;
            if (!quizKeySet.has(qk)) {
              newQuizAttempts.push({
                id: detObjectId(`quiz:${qk}`),
                userId: stu.id,
                chapterId: ch.id,
                score: 80 + ((pIdx * 5) % 20),
                passed: true,
                coinsAwarded: QUIZ_REWARD_COINS,
                answers: { q1: 0, q2: 1, q3: 2 },
                createdAt: daysAgo(6 + pIdx),
              });
              quizKeySet.add(qk);
            }
          }
          const ak = `${stu.id}:${course.id}`;
          if (!assessmentKeySet.has(ak)) {
            newAssessments.push({
              id: detObjectId(`assess:${ak}`),
              userId: stu.id,
              courseId: course.id,
              score: 78 + ((pIdx * 4) % 21),
              passed: true,
              certificateIssued: true,
              createdAt: daysAgo(4 + pIdx),
            });
            assessmentKeySet.add(ak);
          }
          for (const cType of ['COURSE_COMPLETION', 'FINAL_ASSESSMENT']) {
            const ck = `${stu.id}:${course.id}:${cType}`;
            const credId = `SKILL-CERT-2026-${detObjectId(ck).slice(0, 8).toUpperCase()}`;
            if (!certKeySet.has(ck) && !credentialIdSet.has(credId)) {
              newCertificates.push({
                id: detObjectId(`cert:${ck}`),
                recipientId: stu.id,
                courseId: course.id,
                type: cType,
                credentialId: credId,
                issuedAt: daysAgo(4 + pIdx),
              });
              certKeySet.add(ck);
              credentialIdSet.add(credId);
            }
          }
        }
      }
    });

    // Ensure ~45 active students with high wallet balances have at least 1 real paid Chapter 6 unlocked
    const walletsByUser = new Map(
      (await prisma.wallet.findMany({ select: { userId: true, balance: true } })).map((w) => [w.userId, w.balance])
    );
    const courseById = new Map(allSeededCourses.map((c) => [c.id, c]));
    let existingPaidUnlockedCount = 0;
    const studentsWithPaidUnlock = new Set();

    for (const e of existingEnrollments) {
      const c = courseById.get(e.courseId);
      if (!c) continue;
      const paidIds = new Set((c.chapters || []).filter((ch) => !ch.isFree).map((ch) => ch.id));
      if ((e.unlockedChapterIds || []).some((id) => paidIds.has(id))) {
        existingPaidUnlockedCount++;
        studentsWithPaidUnlock.add(e.userId);
      }
    }

    if (existingPaidUnlockedCount < 40) {
      let addedUnlocks = 0;
      for (const e of existingEnrollments) {
        if (addedUnlocks + existingPaidUnlockedCount >= 50) break;
        if (e.userId === studDemo.id || studentsWithPaidUnlock.has(e.userId)) continue;
        if ((walletsByUser.get(e.userId) || 0) < 80) continue;
        const c = courseById.get(e.courseId);
        const ch6 = c?.chapters?.find((ch) => ch.order === 6);
        if (!ch6) continue;

        const nextUnlocked = Array.from(new Set([...(e.unlockedChapterIds || []), ch6.id]));
        enrollmentUpdates.push({ id: e.id, data: { unlockedChapterIds: nextUnlocked } });
        e.unlockedChapterIds = nextUnlocked;
        studentsWithPaidUnlock.add(e.userId);
        recordUnlock(e.userId, c, ch6);
        addedUnlocks++;
      }
    }
  }

  // Also ensure existing passed AssessmentAttempts without FINAL_ASSESSMENT certs get their FINAL_ASSESSMENT cert cleanly
  const passedAssessments = await prisma.assessmentAttempt.findMany({
    where: { passed: true },
    take: 60,
    select: { userId: true, courseId: true, createdAt: true },
  });
  const seededStudentIds = new Set(students.map((s) => s.id));
  const seededCourseIds = new Set(allSeededCourses.map((c) => c.id));

  for (const a of passedAssessments) {
    if (!seededStudentIds.has(a.userId) || !seededCourseIds.has(a.courseId)) continue;
    const ck = `${a.userId}:${a.courseId}:FINAL_ASSESSMENT`;
    const credId = `SKILL-CERT-2026-${detObjectId(ck).slice(0, 8).toUpperCase()}`;
    if (!certKeySet.has(ck) && !credentialIdSet.has(credId)) {
      newCertificates.push({
        id: detObjectId(`cert:${ck}`),
        recipientId: a.userId,
        courseId: a.courseId,
        type: 'FINAL_ASSESSMENT',
        credentialId: credId,
        issuedAt: a.createdAt || daysAgo(10),
      });
      certKeySet.add(ck);
      credentialIdSet.add(credId);
    }
  }

  const enrollmentsCreated = await createManyChunked(prisma.enrollment, newEnrollments);
  const enrollmentsUpdated = await runBatched(enrollmentUpdates, CONFIG.concurrency, (u) =>
    prisma.enrollment.update({ where: { id: u.id }, data: u.data })
  );
  const quizzesCreated = await createManyChunked(prisma.quizAttempt, newQuizAttempts);
  const assessmentsCreated = await createManyChunked(prisma.assessmentAttempt, newAssessments);
  const certsCreated = await createManyChunked(prisma.certificate, newCertificates);

  return {
    newlyUnlockedChaptersByUser,
    counts: {
      enrollmentsCreated,
      enrollmentsUpdated,
      quizzesCreated,
      assessmentsCreated,
      certsCreated,
    },
  };
}

function buildReconcilingTransactions(walletId, diff, existingTxCount) {
  const rows = [];
  if (diff === 0) return rows;

  let remaining = diff;
  let seq = 0;

  if (remaining > 0) {
    while (remaining >= 20 && seq < 40) {
      rows.push({
        id: detObjectId(`tx:reconcile:${walletId}:${existingTxCount}:${seq}`),
        walletId,
        amount: 20,
        type: 'QUIZ_REWARD',
        description: `Chapter quiz mastery reward (#${seq + 1})`,
        createdAt: daysAgo(45 - (seq % 20), seq),
      });
      remaining -= 20;
      seq++;
    }
    while (remaining >= 10) {
      rows.push({
        id: detObjectId(`tx:reconcile:${walletId}:${existingTxCount}:${seq}`),
        walletId,
        amount: 10,
        type: 'DAILY_MISSION',
        description: `Daily learning streak mission milestone`,
        createdAt: daysAgo(40 - (seq % 20), seq),
      });
      remaining -= 10;
      seq++;
    }
    while (remaining >= 5) {
      rows.push({
        id: detObjectId(`tx:reconcile:${walletId}:${existingTxCount}:${seq}`),
        walletId,
        amount: 5,
        type: 'DAILY_LOGIN',
        description: `Daily platform check-in reward`,
        createdAt: daysAgo(35 - (seq % 20), seq),
      });
      remaining -= 5;
      seq++;
    }
    if (remaining > 0) {
      rows.push({
        id: detObjectId(`tx:reconcile:${walletId}:${existingTxCount}:${seq}`),
        walletId,
        amount: remaining,
        type: 'ADMIN_ADJUSTMENT',
        description: `Historical ledger reconciliation credit`,
        createdAt: daysAgo(30),
      });
    }
  } else {
    let deficit = -remaining;
    while (deficit >= PAID_CHAPTER_COST && seq < 10) {
      rows.push({
        id: detObjectId(`tx:reconcile:${walletId}:${existingTxCount}:${seq}`),
        walletId,
        amount: -PAID_CHAPTER_COST,
        type: 'CHAPTER_UNLOCK',
        description: `Unlocked premium chapter module`,
        createdAt: daysAgo(25 - seq),
      });
      deficit -= PAID_CHAPTER_COST;
      seq++;
    }
    if (deficit > 0) {
      rows.push({
        id: detObjectId(`tx:reconcile:${walletId}:${existingTxCount}:${seq}`),
        walletId,
        amount: -deficit,
        type: 'ADMIN_ADJUSTMENT',
        description: `Historical ledger balance reconciliation`,
        createdAt: daysAgo(24),
      });
    }
  }
  return rows;
}

async function ensureWalletsAndLedgers(students, studDemo, newlyUnlockedChaptersByUser) {
  const existingWallets = await prisma.wallet.findMany();
  const walletByUserId = new Map(existingWallets.map((w) => [w.userId, w]));

  const existingTxs = await prisma.walletTransaction.findMany({
    select: { walletId: true, amount: true, referenceId: true, type: true },
  });
  const txSumByWallet = new Map();
  const txCountByWallet = new Map();
  const unlockRefSet = new Set();

  for (const tx of existingTxs) {
    txSumByWallet.set(tx.walletId, (txSumByWallet.get(tx.walletId) || 0) + tx.amount);
    txCountByWallet.set(tx.walletId, (txCountByWallet.get(tx.walletId) || 0) + 1);
    if (tx.type === 'CHAPTER_UNLOCK' && tx.referenceId) {
      unlockRefSet.add(`${tx.walletId}:${tx.referenceId}`);
    }
  }

  const newWallets = [];
  const newTransactions = [];

  for (let i = 0; i < students.length; i++) {
    const stu = students[i];
    let wallet = walletByUserId.get(stu.id);
    const rng = createRng(`wallet:${stu.email}`);

    if (!wallet) {
      // Fresh DB creation: balanced initial ledger (some inactive learners stay at 0-100 coins)
      const isInactive = stu.id !== studDemo.id && i % 10 === 0;
      const baseTxs = [];
      let sum = 0;

      if (!isInactive) {
        baseTxs.push({
          id: detObjectId(`tx:welcome:${stu.id}`),
          amount: 100,
          type: 'CREDIT_BONUS',
          description: 'Welcome complimentary learner bonus',
          createdAt: daysAgo(60),
        });
        sum += 100;

        const quizCount = stu.id === studDemo.id ? 6 : 1 + Math.floor(rng() * 6);
        for (let q = 0; q < quizCount; q++) {
          baseTxs.push({
            id: detObjectId(`tx:initQuiz:${stu.id}:${q}`),
            amount: QUIZ_REWARD_COINS,
            type: 'QUIZ_REWARD',
            description: `Passed chapter knowledge quiz (#${q + 1})`,
            createdAt: daysAgo(45 - q * 3),
          });
          sum += QUIZ_REWARD_COINS;
        }
        const loginCount = stu.id === studDemo.id ? 5 : Math.floor(rng() * 8);
        for (let l = 0; l < loginCount; l++) {
          baseTxs.push({
            id: detObjectId(`tx:initLogin:${stu.id}:${l}`),
            amount: 5,
            type: 'DAILY_LOGIN',
            description: 'Daily learning streak reward',
            createdAt: daysAgo(20 - l),
          });
          sum += 5;
        }
      }

      const walletId = detObjectId(`wallet:${stu.id}`);
      const unlocks = newlyUnlockedChaptersByUser.get(stu.id) || [];
      for (const unl of unlocks) {
        if (sum >= PAID_CHAPTER_COST) {
          baseTxs.push({
            id: detObjectId(`tx:unlock:${walletId}:${unl.chapterId}`),
            amount: -PAID_CHAPTER_COST,
            type: 'CHAPTER_UNLOCK',
            description: `Unlocked Chapter 7: ${unl.chapterTitle}`,
            referenceId: unl.chapterId,
            createdAt: daysAgo(8),
          });
          sum -= PAID_CHAPTER_COST;
        }
      }

      wallet = {
        id: walletId,
        userId: stu.id,
        balance: sum,
        lastLoginBonus: isInactive ? null : daysAgo(2),
        createdAt: daysAgo(60),
        updatedAt: daysAgo(2),
      };
      newWallets.push(wallet);
      walletByUserId.set(stu.id, wallet);
      for (const t of baseTxs) {
        newTransactions.push({ ...t, walletId });
      }
      txSumByWallet.set(walletId, sum);
      txCountByWallet.set(walletId, baseTxs.length);
    } else {
      // Existing wallet: attach any new Chapter 6 unlock tx first, then reconcile exact balance == sum(tx)
      let currentSum = txSumByWallet.get(wallet.id) || 0;
      let currentCount = txCountByWallet.get(wallet.id) || 0;

      const unlocks = newlyUnlockedChaptersByUser.get(stu.id) || [];
      for (const unl of unlocks) {
        const uk = `${wallet.id}:${unl.chapterId}`;
        if (!unlockRefSet.has(uk)) {
          newTransactions.push({
            id: detObjectId(`tx:unlock:${wallet.id}:${unl.chapterId}`),
            walletId: wallet.id,
            amount: -PAID_CHAPTER_COST,
            type: 'CHAPTER_UNLOCK',
            description: `Unlocked Paid Chapter: ${unl.chapterTitle}`,
            referenceId: unl.chapterId,
            createdAt: daysAgo(6),
          });
          unlockRefSet.add(uk);
          currentSum -= PAID_CHAPTER_COST;
          currentCount += 1;
        }
      }

      const diff = wallet.balance - currentSum;
      if (diff !== 0) {
        const recTxs = buildReconcilingTransactions(wallet.id, diff, currentCount);
        newTransactions.push(...recTxs);
        txSumByWallet.set(wallet.id, currentSum + diff);
      }
    }
  }

  const walletsCreated = await createManyChunked(prisma.wallet, newWallets);
  const transactionsCreated = await createManyChunked(prisma.walletTransaction, newTransactions);
  return { walletsCreated, transactionsCreated };
}

async function ensureCareerOpportunitiesAndRecruitment(companyPairs, students, studDemo) {
  const existingOpps = await prisma.opportunity.findMany();
  const oppByCompanyAndTitle = new Map(existingOpps.map((o) => [`${o.companyId}:${o.title}`, o]));

  const newOpps = [];
  const seededOpps = [];

  for (const { user: compUser, compData } of companyPairs) {
    for (let oIdx = 0; oIdx < compData.opportunities.length; oIdx++) {
      const oDef = compData.opportunities[oIdx];
      const key = `${compUser.id}:${oDef.title}`;
      let opp = oppByCompanyAndTitle.get(key);
      if (!opp) {
        opp = {
          id: detObjectId(`opp:${key}`),
          companyId: compUser.id,
          title: oDef.title,
          description: oDef.description,
          type: oDef.type,
          category: oDef.category,
          industry: compData.industry,
          location: oDef.location,
          workplaceType: oDef.workplaceType || 'HYBRID',
          duration: oDef.duration || '6 months',
          startDate: daysAhead(45),
          deadline: oDef.status === 'CLOSED' ? daysAgo(5) : daysAhead(60),
          positions: oDef.type === 'INTERNSHIP' ? 3 : 2,
          filledPositions: oDef.status === 'CLOSED' ? 2 : 0,
          skills: oDef.skills || [],
          optionalSkills: oDef.optionalSkills || [],
          educationalRequirements: oDef.educationalRequirements || 'Engineering or Bachelor degree',
          experienceLevel: oDef.experienceLevel || 'Entry / Junior',
          responsibilities: oDef.responsibilities || [],
          benefits: oDef.benefits || [],
          stipend: oDef.stipend || null,
          eligibility: oDef.eligibility || 'Open to qualified students and recent graduates across Tunisia and EMEA',
          status: oDef.status || 'PUBLISHED',
          isOpen: oDef.isOpen ?? (oDef.status === 'PUBLISHED'),
          publishedAt: oDef.status === 'DRAFT' ? null : daysAgo(25 - (oIdx * 3)),
          createdAt: daysAgo(30 - oIdx),
          updatedAt: daysAgo(2),
        };
        newOpps.push(opp);
        oppByCompanyAndTitle.set(key, opp);
      }
      seededOpps.push(opp);
    }
  }

  const opportunitiesCreated = await createManyChunked(prisma.opportunity, newOpps);

  // Also load any existing seeded company opps (such as recruiter.demo's Senior Frontend Engineer)
  const seededCompanyIds = new Set(companyPairs.map((c) => c.user.id));
  const managedOpps = existingOpps.filter((o) => seededCompanyIds.has(o.companyId)).concat(newOpps);

  const existingApps = await prisma.application.findMany({
    include: {
      timeline: true,
      interviews: true,
      offer: true,
    },
  });
  const appKeySet = new Set(existingApps.map((a) => `${a.opportunityId}:${a.studentId}`));
  const oppMap = new Map(managedOpps.map((o) => [o.id, o]));

  const newApps = [];
  const newInterviews = [];
  const newOffers = [];
  const newTimeline = [];

  // 1. Backfill realistic multi-step ApplicationTimeline for existing progressed applications
  const timelineKeySet = new Set();
  for (const app of existingApps) {
    for (const tl of app.timeline || []) {
      timelineKeySet.add(`${app.id}:${tl.toStatus || tl.action}`);
    }
  }

  const progressionMap = {
    PENDING: ['PENDING'],
    REVIEWING: ['PENDING', 'REVIEWING'],
    SHORTLISTED: ['PENDING', 'REVIEWING', 'SHORTLISTED'],
    INTERVIEW: ['PENDING', 'REVIEWING', 'SHORTLISTED', 'INTERVIEW'],
    OFFERED: ['PENDING', 'REVIEWING', 'SHORTLISTED', 'INTERVIEW', 'OFFERED'],
    ACCEPTED: ['PENDING', 'REVIEWING', 'SHORTLISTED', 'INTERVIEW', 'OFFERED', 'ACCEPTED'],
    REJECTED: ['PENDING', 'REVIEWING', 'REJECTED'],
    WITHDRAWN: ['PENDING', 'REVIEWING', 'WITHDRAWN'],
    CANCELLED: ['PENDING', 'REVIEWING', 'CANCELLED'],
  };

  for (const app of existingApps) {
    const opp = oppMap.get(app.opportunityId);
    if (!opp) continue;
    const steps = progressionMap[app.status] || ['PENDING'];
    for (let sIdx = 1; sIdx < steps.length; sIdx++) {
      const fromStatus = steps[sIdx - 1];
      const toStatus = steps[sIdx];
      const tk = `${app.id}:${toStatus}`;
      if (!timelineKeySet.has(tk)) {
        const isStudentAction = toStatus === 'ACCEPTED' || toStatus === 'WITHDRAWN';
        newTimeline.push({
          id: detObjectId(`tl:${tk}`),
          applicationId: app.id,
          action:
            toStatus === 'INTERVIEW'
              ? 'INTERVIEW_SCHEDULED'
              : toStatus === 'OFFERED'
              ? 'OFFER_SENT'
              : toStatus === 'ACCEPTED'
              ? 'OFFER_ACCEPTED'
              : 'STATUS_UPDATED',
          fromStatus,
          toStatus,
          note: `Progressed from ${fromStatus} to ${toStatus}`,
          performedById: isStudentAction ? app.studentId : opp.companyId,
          performedByRole: isStudentAction ? 'STUDENT' : 'COMPANY',
          createdAt: daysAgo(Math.max(1, 18 - sIdx * 3)),
        });
        timelineKeySet.add(tk);
      }
    }
  }

  // 2. Ensure coverage of ALL 9 statuses (including CANCELLED, plus DECLINED offers and COMPLETED/CANCELLED interviews)
  const existingAppStatuses = new Set(existingApps.map((a) => a.status));
  const statusCycle = [
    'PENDING',
    'REVIEWING',
    'SHORTLISTED',
    'INTERVIEW',
    'OFFERED',
    'ACCEPTED',
    'REJECTED',
    'WITHDRAWN',
    'CANCELLED',
  ];

  const appCountByOpp = new Map();
  for (const app of existingApps) {
    appCountByOpp.set(app.opportunityId, (appCountByOpp.get(app.opportunityId) || 0) + 1);
  }

  const targetOppsForApps = seededOpps.filter(
    (o) => o.status !== 'DRAFT' && (appCountByOpp.get(o.id) || 0) < 3
  );

  // Guarantee several CANCELLED applications if missing (plus balanced applications on under-populated opps)
  let stuCursor = 1;
  for (let oIdx = 0; oIdx < targetOppsForApps.length; oIdx++) {
    const opp = targetOppsForApps[oIdx];
    const currentOppApps = appCountByOpp.get(opp.id) || 0;
    const targetForOpp = oIdx < 4 ? 5 : 3;
    const neededCount = Math.max(0, targetForOpp - currentOppApps);
    for (let aIdx = 0; aIdx < neededCount; aIdx++) {
      const stu = students[(stuCursor * 7 + oIdx * 3 + aIdx) % students.length];
      stuCursor++;
      if (!stu || stu.id === studDemo.id) continue;
      const key = `${opp.id}:${stu.id}`;
      if (appKeySet.has(key)) continue;

      let status = statusCycle[(oIdx + aIdx) % statusCycle.length];
      if (!existingAppStatuses.has('CANCELLED') && aIdx === 0) {
        status = 'CANCELLED';
        existingAppStatuses.add('CANCELLED');
      }

      const matchScore = 54 + ((stuCursor * 11 + aIdx * 7) % 43);
      const appId = detObjectId(`app:${key}`);
      const oppSkills = opp.skills || [];
      const matchedSkills = oppSkills.slice(0, Math.max(1, Math.ceil(oppSkills.length * (matchScore / 100))));
      const missingSkills = oppSkills.slice(matchedSkills.length);

      newApps.push({
        id: appId,
        opportunityId: opp.id,
        studentId: stu.id,
        status,
        notes: `Passionate candidate eager to contribute to ${opp.title} with hands-on Skillority coursework.`,
        resumeUrl: `https://cdn.skillority.tn/resumes/${stu.id}.pdf`,
        coverLetter: `Dear Hiring Team, I am excited to apply for ${opp.title}. My training in ${matchedSkills.join(', ')} aligns closely with your roadmap.`,
        portfolioUrl: `https://portfolio.skillority.tn/${stu.id.slice(0, 8)}`,
        githubUrl: `https://github.com/skillority-${stu.id.slice(0, 8)}`,
        linkedinUrl: `https://linkedin.com/in/skillority-${stu.id.slice(0, 8)}`,
        candidateSkills: matchedSkills,
        matchScore,
        matchAnalysis: {
          matchedSkills,
          missingSkills,
          summary: `${matchScore}% technical overlap with role requirements.`,
        },
        internalNotes:
          status === 'SHORTLISTED' || status === 'INTERVIEW' || status === 'OFFERED'
            ? 'Strong practical portfolio and clean system design fundamentals.'
            : null,
        rating: status === 'REJECTED' ? 2 : status === 'ACCEPTED' || status === 'OFFERED' ? 5 : 4,
        rejectionReason: status === 'REJECTED' ? 'Selected candidate had closer domain match on embedded tooling.' : null,
        withdrawnAt: status === 'WITHDRAWN' ? daysAgo(4) : null,
        createdAt: daysAgo(22 - (aIdx * 2)),
        updatedAt: daysAgo(2),
      });
      appKeySet.add(key);

      // Timeline steps for this new application
      const steps = progressionMap[status] || ['PENDING'];
      steps.forEach((stepStatus, stepIdx) => {
        const isStudent = stepIdx === 0 || stepStatus === 'ACCEPTED' || stepStatus === 'WITHDRAWN';
        newTimeline.push({
          id: detObjectId(`tl:${appId}:${stepStatus}`),
          applicationId: appId,
          action:
            stepIdx === 0
              ? 'APPLICATION_SUBMITTED'
              : stepStatus === 'INTERVIEW'
              ? 'INTERVIEW_SCHEDULED'
              : stepStatus === 'OFFERED'
              ? 'OFFER_SENT'
              : stepStatus === 'ACCEPTED'
              ? 'OFFER_ACCEPTED'
              : 'STATUS_UPDATED',
          fromStatus: stepIdx === 0 ? null : steps[stepIdx - 1],
          toStatus: stepStatus,
          note: stepIdx === 0 ? 'Submitted application' : `Updated status to ${stepStatus}`,
          performedById: isStudent ? stu.id : opp.companyId,
          performedByRole: isStudent ? 'STUDENT' : 'COMPANY',
          createdAt: daysAgo(22 - stepIdx * 3),
        });
      });

      // Interview records for INTERVIEW / OFFERED / ACCEPTED / CANCELLED cases
      if (['INTERVIEW', 'OFFERED', 'ACCEPTED', 'CANCELLED'].includes(status)) {
        const intStatus =
          status === 'CANCELLED'
            ? 'CANCELLED'
            : status === 'OFFERED' || status === 'ACCEPTED'
            ? 'COMPLETED'
            : aIdx % 3 === 0
            ? 'RESCHEDULED'
            : 'SCHEDULED';
        newInterviews.push({
          id: detObjectId(`interview:${appId}`),
          applicationId: appId,
          opportunityId: opp.id,
          studentId: stu.id,
          companyId: opp.companyId,
          scheduledAt: intStatus === 'COMPLETED' ? daysAgo(5) : daysAhead(4 + (aIdx % 10)),
          timezone: 'Africa/Tunis',
          interviewType: aIdx % 2 === 0 ? 'TECHNICAL' : 'VIDEO',
          meetingLink: `https://meet.skillority.tn/${appId.slice(0, 10)}`,
          location: opp.location,
          instructions: 'Please be ready to walk through one recent project architecture diagram.',
          status: intStatus,
          feedback:
            intStatus === 'COMPLETED'
              ? 'Clear problem decomposition and solid debugging fluency.'
              : null,
          createdAt: daysAgo(10),
          updatedAt: daysAgo(3),
        });
      }

      // Offer records for OFFERED / ACCEPTED / select REJECTED (DECLINED offer)
      if (status === 'OFFERED' || status === 'ACCEPTED' || (status === 'REJECTED' && aIdx % 2 === 1)) {
        const offerStatus = status === 'ACCEPTED' ? 'ACCEPTED' : status === 'REJECTED' ? 'DECLINED' : 'PENDING';
        newOffers.push({
          id: detObjectId(`offer:${appId}`),
          applicationId: appId,
          opportunityId: opp.id,
          studentId: stu.id,
          companyId: opp.companyId,
          title: opp.title,
          stipend: opp.stipend || '1,000 TND / month',
          startDate: daysAhead(30),
          duration: opp.duration || '6 months',
          conditions: 'Valid academic convention or diploma verification prior to onboarding.',
          expiresAt: daysAhead(14),
          status: offerStatus,
          declinedReason: offerStatus === 'DECLINED' ? 'Accepted another PFE offer closer to home city.' : null,
          respondedAt: offerStatus === 'PENDING' ? null : daysAgo(2),
          createdAt: daysAgo(6),
          updatedAt: daysAgo(2),
        });
      }
    }
  }

  // Ensure student.demo has an active interview/offer if fresh DB
  const studDemoApps = existingApps.filter((a) => a.studentId === studDemo.id).length;
  if (studDemoApps === 0 && seededOpps.length >= 3) {
    const demoStatuses = ['INTERVIEW', 'OFFERED', 'PENDING'];
    for (let dIdx = 0; dIdx < 3; dIdx++) {
      const opp = seededOpps[dIdx];
      const key = `${opp.id}:${studDemo.id}`;
      if (appKeySet.has(key)) continue;
      const appId = detObjectId(`app:${key}`);
      const st = demoStatuses[dIdx];
      newApps.push({
        id: appId,
        opportunityId: opp.id,
        studentId: studDemo.id,
        status: st,
        notes: 'Final-year software engineering candidate enthusiastic about production engineering.',
        coverLetter: `Excited to apply for ${opp.title} and contribute across full-stack architecture.`,
        candidateSkills: opp.skills.slice(0, 4),
        matchScore: 86 + dIdx * 3,
        matchAnalysis: { matchedSkills: opp.skills.slice(0, 4), missingSkills: opp.skills.slice(4), summary: 'Strong technical alignment.' },
        rating: 5,
        createdAt: daysAgo(15 - dIdx * 3),
        updatedAt: daysAgo(2),
      });
      appKeySet.add(key);
      if (st === 'INTERVIEW') {
        newInterviews.push({
          id: detObjectId(`interview:${appId}`),
          applicationId: appId,
          opportunityId: opp.id,
          studentId: studDemo.id,
          companyId: opp.companyId,
          scheduledAt: daysAhead(5),
          timezone: 'Africa/Tunis',
          interviewType: 'TECHNICAL',
          meetingLink: `https://meet.skillority.tn/${appId.slice(0, 10)}`,
          status: 'SCHEDULED',
          createdAt: daysAgo(4),
          updatedAt: daysAgo(2),
        });
      }
      if (st === 'OFFERED') {
        newOffers.push({
          id: detObjectId(`offer:${appId}`),
          applicationId: appId,
          opportunityId: opp.id,
          studentId: studDemo.id,
          companyId: opp.companyId,
          title: opp.title,
          stipend: opp.stipend || '1,200 TND / month',
          startDate: daysAhead(30),
          duration: opp.duration || '6 months',
          expiresAt: daysAhead(14),
          status: 'PENDING',
          createdAt: daysAgo(3),
          updatedAt: daysAgo(1),
        });
      }
    }
  }

  const applicationsCreated = await createManyChunked(prisma.application, newApps);
  const interviewsCreated = await createManyChunked(prisma.interview, newInterviews);
  const offersCreated = await createManyChunked(prisma.offer, newOffers);
  const timelinesCreated = await createManyChunked(prisma.applicationTimeline, newTimeline);

  return {
    opportunitiesCreated,
    applicationsCreated,
    interviewsCreated,
    offersCreated,
    timelinesCreated,
  };
}

async function ensureCommunityMessagesNotificationsInvitations(
  { students, instructors, companies, admins, studDemo, instrDemo, recruiterDemo, adminDemo },
  sharedPasswordHash
) {
  // 1. Community Posts & Comments
  const existingPosts = await prisma.communityPost.findMany({
    include: { comments: { select: { postId: true, content: true } } },
  });
  const postByTitle = new Map(existingPosts.map((p) => [p.title, p]));
  const commentKeySet = new Set();
  for (const p of existingPosts) {
    for (const c of p.comments || []) {
      commentKeySet.add(`${c.postId}:${c.content.slice(0, 60)}`);
    }
  }

  const allAuthors = [studDemo, instrDemo, ...students.slice(1, 60), ...instructors.slice(1, 25)];
  const newPosts = [];
  const newComments = [];

  for (let i = 0; i < COMMUNITY_TOPICS.length; i++) {
    const topic = COMMUNITY_TOPICS[i];
    let post = postByTitle.get(topic.title);
    if (!post) {
      const rng = createRng(`post:${topic.title}`);
      const author = allAuthors[(i * 7) % allAuthors.length];
      const likers = pickN(rng, allAuthors, 4 + (i % 15)).map((u) => u.id);
      post = {
        id: detObjectId(`post:${topic.title}`),
        authorId: author.id,
        title: topic.title,
        content: topic.content,
        tags: topic.tags,
        likesCount: likers.length,
        likedByIds: likers,
        createdAt: daysAgo(45 - (i % 35)),
        updatedAt: daysAgo(3),
      };
      newPosts.push(post);
      postByTitle.set(topic.title, post);
    }

    (topic.comments || []).forEach((commentText, cIdx) => {
      const ck = `${post.id}:${commentText.slice(0, 60)}`;
      if (!commentKeySet.has(ck)) {
        const commenter = allAuthors[(i * 5 + cIdx * 11 + 3) % allAuthors.length];
        newComments.push({
          id: detObjectId(`comment:${post.id}:${cIdx}:${commentText.slice(0, 30)}`),
          postId: post.id,
          authorId: commenter.id,
          content: commentText,
          createdAt: daysAgo(Math.max(1, 30 - i - cIdx)),
          updatedAt: daysAgo(1),
        });
        commentKeySet.add(ck);
      }
    });
  }

  const postsCreated = await createManyChunked(prisma.communityPost, newPosts);
  const commentsCreated = await createManyChunked(prisma.comment, newComments);

  // 2. Direct Messages (~100 rich conversations across Students, Instructors, Companies, Admins)
  const existingMessages = await prisma.message.findMany({
    select: { conversationId: true, senderId: true, recipientId: true, content: true },
  });
  const convIdByPair = new Map();
  const countByPair = new Map();
  const msgKeySet = new Set();

  for (const m of existingMessages) {
    const pairKey = [m.senderId, m.recipientId].sort().join(':');
    convIdByPair.set(pairKey, m.conversationId);
    countByPair.set(pairKey, (countByPair.get(pairKey) || 0) + 1);
    msgKeySet.add(`${pairKey}:${m.content.slice(0, 50)}`);
  }

  const conversationPairs = [];
  // Featured demo conversations
  conversationPairs.push(
    { a: studDemo, b: instructors[1 % instructors.length], kind: 'mentor' },
    { a: studDemo, b: companies[1 % companies.length], kind: 'recruiter' },
    { a: studDemo, b: students[1 % students.length], kind: 'peer' },
    { a: adminDemo, b: instrDemo, kind: 'review' }
  );
  // 40 Student <-> Instructor conversations
  for (let i = 0; i < 40; i++) {
    conversationPairs.push({
      a: students[(i * 9 + 2) % students.length],
      b: instructors[(i * 2 + 1) % instructors.length],
      kind: 'mentor',
    });
  }
  // 35 Student <-> Recruiter conversations
  for (let i = 0; i < 35; i++) {
    conversationPairs.push({
      a: students[(i * 11 + 5) % students.length],
      b: companies[i % companies.length],
      kind: 'recruiter',
    });
  }
  // 20 Student <-> Peer Student conversations
  for (let i = 0; i < 20; i++) {
    const s1 = students[(i * 6 + 3) % students.length];
    const s2 = students[(i * 6 + 17) % students.length];
    if (s1.id !== s2.id) conversationPairs.push({ a: s1, b: s2, kind: 'peer' });
  }
  // 5 Admin <-> Instructor review threads
  for (let i = 0; i < 5; i++) {
    conversationPairs.push({
      a: admins[i % admins.length],
      b: instructors[(i * 5 + 3) % instructors.length],
      kind: 'review',
    });
  }

  const seenPairs = new Set();
  const newMessages = [];

  conversationPairs.forEach((spec, idx) => {
    if (!spec.a || !spec.b || spec.a.id === spec.b.id) return;
    const pairKey = [spec.a.id, spec.b.id].sort().join(':');
    if (seenPairs.has(pairKey)) return;
    seenPairs.add(pairKey);

    if ((countByPair.get(pairKey) || 0) >= 2) return; // Skip already-populated conversations

    const convId = convIdByPair.get(pairKey) || detObjectId(`conv:${pairKey}`);
    const scripts = {
      mentor: [
        { fromA: true, text: `Hi! Quick question regarding the Chapter 4 implementation patterns and best practices.`, hoursAgo: 72, read: true },
        { fromA: false, text: `Hello! Focus on separating schema validation from persistence calls, and add unit coverage for error branches.`, hoursAgo: 60, read: true },
        { fromA: true, text: `Makes complete sense—thank you! I will push the updated capstone repository tonight.`, hoursAgo: 18, read: idx % 3 === 0 },
      ],
      recruiter: [
        { fromA: false, text: `Bonjour! Our engineering hiring team reviewed your Skillority profile and verified course projects.`, hoursAgo: 96, read: true },
        { fromA: true, text: `Thank you for reaching out! I am very excited about your upcoming PFE and junior engineering track.`, hoursAgo: 80, read: true },
        { fromA: false, text: `Great—please pick a slot using your interview dashboard link for this Thursday.`, hoursAgo: 12, read: idx % 2 === 0 },
      ],
      peer: [
        { fromA: true, text: `Hey! Are you joining the study group lab on Kubernetes & system design tonight?`, hoursAgo: 40, read: true },
        { fromA: false, text: `Yes! Just wrapping up the quiz assessment first, see you at 19:00.`, hoursAgo: 14, read: idx % 2 === 1 },
      ],
      review: [
        { fromA: true, text: `Curriculum QA note: your newly submitted syllabus and assessment rubric passed verification.`, hoursAgo: 50, read: true },
        { fromA: false, text: `Thank you! I have also expanded the paid capstone lessons with troubleshooting examples.`, hoursAgo: 20, read: false },
      ],
    };

    const lines = scripts[spec.kind] || scripts.peer;
    lines.forEach((line, msgIdx) => {
      const senderId = line.fromA ? spec.a.id : spec.b.id;
      const recipientId = line.fromA ? spec.b.id : spec.a.id;
      const mk = `${pairKey}:${line.text.slice(0, 50)}`;
      if (!msgKeySet.has(mk)) {
        newMessages.push({
          id: detObjectId(`msg:${pairKey}:${msgIdx}`),
          conversationId: convId,
          senderId,
          recipientId,
          content: line.text,
          isRead: line.read,
          createdAt: daysAgo(Math.floor(line.hoursAgo / 24), line.hoursAgo % 24),
        });
        msgKeySet.add(mk);
      }
    });
  });

  const messagesCreated = await createManyChunked(prisma.message, newMessages);

  // 3. Notifications (Students, Instructors, Companies, Admins — deduplicated by userId + title + linkUrl)
  const existingNotifs = await prisma.notification.findMany({
    select: { userId: true, title: true, linkUrl: true },
  });
  const notifKeySet = new Set(existingNotifs.map((n) => `${n.userId}:${n.title}:${n.linkUrl || ''}`));
  const newNotifs = [];

  const pushNotif = (userId, title, message, type, linkUrl, isRead, daysOld) => {
    const k = `${userId}:${title}:${linkUrl || ''}`;
    if (!notifKeySet.has(k)) {
      newNotifs.push({
        id: detObjectId(`notif:${k}`),
        userId,
        title,
        message,
        type,
        linkUrl,
        isRead,
        createdAt: daysAgo(daysOld),
      });
      notifKeySet.add(k);
    }
  };

  // Student notifications (ensure demo + first 260 students have realistic notifications)
  const studentNotifTemplates = [
    { title: 'Quiz Mastery Reward Credited', message: 'You earned 20 SkillCoins for scoring above 70% on a chapter quiz.', type: 'WALLET', linkUrl: '/student/wallet' },
    { title: 'New PFE & Junior Roles Matched', message: 'Explore new internships and full-time roles aligned with your skills.', type: 'RECRUITMENT', linkUrl: '/student/careers' },
    { title: 'Chapter Progress Milestone', message: 'Keep going! Complete the next chapter to unlock your assessment.', type: 'COURSE', linkUrl: '/student/learn' },
    { title: 'New Reply in Community Forum', message: 'Engineers shared detailed advice in a discussion you follow.', type: 'COMMUNITY', linkUrl: '/student/community' },
  ];
  for (let i = 0; i < Math.min(students.length, 260); i++) {
    const stu = students[i];
    const tpl1 = studentNotifTemplates[i % studentNotifTemplates.length];
    const tpl2 = studentNotifTemplates[(i + 2) % studentNotifTemplates.length];
    pushNotif(stu.id, tpl1.title, tpl1.message, tpl1.type, tpl1.linkUrl, i % 3 !== 0, 2 + (i % 10));
    if (i === 0 || i % 2 === 0) {
      pushNotif(stu.id, tpl2.title, tpl2.message, tpl2.type, tpl2.linkUrl, true, 7 + (i % 12));
    }
  }

  // Instructor notifications (all 100 instructors)
  for (let i = 0; i < instructors.length; i++) {
    const inst = instructors[i];
    pushNotif(
      inst.id,
      'Student Enrollment Growth Update',
      'New learners enrolled in your courses and completed chapter quizzes this week.',
      'COURSE',
      '/instructor/courses',
      i % 2 === 0,
      3 + (i % 8)
    );
    if (i === 0 || i % 4 === 0) {
      pushNotif(
        inst.id,
        'Course Quality Standards Verified',
        'All chapter quizzes and structured lessons meet Skillority curriculum guidelines.',
        'SYSTEM',
        '/instructor/courses',
        true,
        9
      );
    }
  }

  // Company / Recruiter notifications (all 20 companies)
  for (let i = 0; i < companies.length; i++) {
    const comp = companies[i];
    pushNotif(
      comp.id,
      'New Candidate Applications Ready for Review',
      'High-match PFE and junior candidates applied to your published opportunities.',
      'RECRUITMENT',
      '/company/opportunities',
      i % 2 === 1,
      2 + (i % 5)
    );
  }

  // Admin notifications
  for (let i = 0; i < admins.length; i++) {
    pushNotif(
      admins[i].id,
      'Courses Awaiting Curriculum Review',
      'New instructor course submissions are ready in the Admin Course Review Queue.',
      'SYSTEM',
      '/admin/courses/reviews',
      i > 1,
      1 + i
    );
  }

  const notificationsCreated = await createManyChunked(prisma.notification, newNotifs);

  // 4. Admin Invitations (skip existing unique emails)
  const existingInvites = await prisma.adminInvitation.findMany({ select: { email: true } });
  const existingInviteEmails = new Set(existingInvites.map((inv) => inv.email.toLowerCase()));
  const seedInvites = [
    {
      id: detObjectId('adminInvite:ops@skillority.app'),
      email: 'ops.moderator@skillority.app',
      tokenHash: crypto.createHash('sha256').update(sharedPasswordHash + ':invite1').digest('hex'),
      role: 'ADMIN',
      createdById: adminDemo.id,
      isAccepted: false,
      expiresAt: daysAhead(30),
      createdAt: daysAgo(2),
    },
    {
      id: detObjectId('adminInvite:curriculum.lead@skillority.app'),
      email: 'curriculum.lead@skillority.app',
      tokenHash: crypto.createHash('sha256').update(sharedPasswordHash + ':invite2').digest('hex'),
      role: 'ADMIN',
      createdById: adminDemo.id,
      isAccepted: true,
      expiresAt: daysAhead(30),
      createdAt: daysAgo(15),
    },
  ].filter((inv) => !existingInviteEmails.has(inv.email));

  const invitationsCreated = await createManyChunked(prisma.adminInvitation, seedInvites);

  return {
    postsCreated,
    commentsCreated,
    messagesCreated,
    notificationsCreated,
    invitationsCreated,
  };
}

// ── Main Runner ───────────────────────────────────────────────────────────────

async function main() {
  const startMs = Date.now();

  if (process.env.NODE_ENV === 'production') {
    throw new Error('SAFETY ABORT: Refusing to run seed script with NODE_ENV=production.');
  }
  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL is not configured.');
  }

  const safeDbTarget = process.env.DATABASE_URL.replace(/:\/\/[^@]+@/, '://***@').split('?')[0];
  console.log('===================================================================');
  console.log('Skillority Deterministic Idempotent Database Seeder');
  console.log(`Target DB   : ${safeDbTarget}`);
  console.log(`Environment : ${process.env.NODE_ENV || 'development'}`);
  console.log(
    `Target Sizes: students=${CONFIG.studentsCount}, instructors=${CONFIG.instructorsCount}, companies=${CONFIG.companiesCount}, courses=${CONFIG.coursesCount}`
  );
  console.log('===================================================================');

  const sharedPasswordHash = await hashPassword(CONFIG.demoPassword);

  const userPhase = await ensureUsersAndProfiles(sharedPasswordHash);
  console.log('[1/7] Users & Profiles synced:', userPhase.counts);

  const careerPhase = await ensureCareerPathsAndGoals(userPhase.students, userPhase.studDemo);
  console.log('[2/7] Career Paths & Goals synced:', {
    pathsCreated: careerPhase.pathsCreated,
    goalsCreated: careerPhase.goalsCreated,
  });

  const curriculumPhase = await ensureCurriculum(
    userPhase.instructors,
    userPhase.instrDemo,
    userPhase.qaUserIds
  );
  console.log('[3/7] Courses, Chapters, Lessons & Quizzes synced:', curriculumPhase.counts);

  const careerCourseSync = await syncCareerPathRecommendedCourses(
    careerPhase.careerPaths,
    curriculumPhase.allSeededCourses
  );
  console.log('[4/7] CareerPath recommended courses updated:', careerCourseSync);

  const learningPhase = await ensureLearningActivityAndUnlocks(
    userPhase.students,
    userPhase.studDemo,
    curriculumPhase.allSeededCourses,
    curriculumPhase.newlyCreatedCourseIds
  );
  console.log('[5/7] Enrollments, Unlocks, Quizzes, Assessments & Certs synced:', learningPhase.counts);

  const walletPhase = await ensureWalletsAndLedgers(
    userPhase.students,
    userPhase.studDemo,
    learningPhase.newlyUnlockedChaptersByUser
  );
  console.log('[6/7] Wallets & Reconciled Transaction Ledgers synced:', walletPhase);

  const recruitmentPhase = await ensureCareerOpportunitiesAndRecruitment(
    userPhase.companyPairs,
    userPhase.students,
    userPhase.studDemo
  );
  const socialPhase = await ensureCommunityMessagesNotificationsInvitations(userPhase, sharedPasswordHash);
  console.log('[7/7] Recruitment, Community, Messages, Notifications & Invites synced:', {
    ...recruitmentPhase,
    ...socialPhase,
  });

  // Final database summary snapshot
  const [
    usersTotal,
    profilesTotal,
    coursesTotal,
    chaptersTotal,
    lessonsTotal,
    enrollmentsTotal,
    walletsTotal,
    walletTxTotal,
    opportunitiesTotal,
    applicationsTotal,
    messagesTotal,
    notificationsTotal,
    postsTotal,
    commentsTotal,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.profile.count(),
    prisma.course.count(),
    prisma.chapter.count(),
    prisma.lesson.count(),
    prisma.enrollment.count(),
    prisma.wallet.count(),
    prisma.walletTransaction.count(),
    prisma.opportunity.count(),
    prisma.application.count(),
    prisma.message.count(),
    prisma.notification.count(),
    prisma.communityPost.count(),
    prisma.comment.count(),
  ]);

  const elapsedSec = ((Date.now() - startMs) / 1000).toFixed(2);
  console.log('-------------------------------------------------------------------');
  console.log(`Seeding finished in ${elapsedSec}s`);
  console.log({
    usersTotal,
    profilesTotal,
    coursesTotal,
    chaptersTotal,
    lessonsTotal,
    enrollmentsTotal,
    walletsTotal,
    walletTxTotal,
    opportunitiesTotal,
    applicationsTotal,
    messagesTotal,
    notificationsTotal,
    postsTotal,
    commentsTotal,
  });
  console.log('===================================================================');
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
