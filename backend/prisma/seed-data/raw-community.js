/**
 * Community Posts & Discussions Seed Data
 * Authentic community conversations covering career guidance, technical questions,
 * PFE internship prep in Tunisia, tech stacks, and project feedback.
 */

export const COMMUNITY_TOPICS = [
  {
    title: 'Tips for landing a top PFE (End of Studies) internship in Tunisia for 2026?',
    content: 'Hello everyone! I am entering my final engineering year and starting to prepare applications for my PFE internship. For alumni and current interns at InstaDeep, Vermeg, Expensya, or abroad: what made your application stand out? Should I prioritize GitHub open source projects or leetcode style problem solving?',
    tags: ['careers', 'pfe-internship', 'advice', 'tunisia-tech'],
    comments: [
      'Focus on having 1 or 2 deep, well-architected full-stack or ML projects on GitHub with a live demo URL and clear README. Hiring managers rarely have time to clone repos without a demo.',
      'Definitely prepare your core fundamentals! In technical interviews, expect questions on asynchronous programming, database indexing, and how your project handles edge cases.',
      'Don’t hesitate to reach out directly to engineering leads on LinkedIn with a polite, tailored message explaining why their specific tech stack excites you.',
      'Also make sure your resume fits on one clean page with quantifiable achievements (e.g. "improved query response time by 40%").'
    ]
  },
  {
    title: 'Next.js 15 App Router vs Pages Router: What are you using in production?',
    content: 'We recently started refactoring our startup platform from Next.js Pages router to Next.js 15 App Router with React Server Components. The mental model shift took a couple of days, but the automatic data fetching waterfall reduction and smaller client bundle sizes are incredible. Curious how many teams in our community have migrated?',
    tags: ['nextjs', 'react', 'web-development', 'architecture'],
    comments: [
      'We made the jump 3 months ago! Server actions drastically simplified our form handling without having to write separate API route boilerplate.',
      'The initial caching behavior in earlier versions was tricky, but Next 15 making fetches un-cached by default made mental models so much cleaner.',
      'Make sure to audit your third-party component libraries! Any library using browser APIs needs "use client" boundaries.'
    ]
  },
  {
    title: 'How to properly optimize MongoDB queries and aggregation pipelines with Prisma?',
    content: 'Hey developers! I noticed that some of our findMany queries were taking over 250ms on MongoDB Atlas as our collections grew past 50k documents. What are your golden rules for compound indexing in Prisma schema and avoiding unindexed in-memory sorts?',
    tags: ['mongodb', 'prisma', 'database', 'backend'],
    comments: [
      'Always add @@index([status, createdAt]) or whatever fields you filter and sort by together. In MongoDB, sort order must match the index prefix.',
      'Use select carefully to only fetch the exact fields you need rather than entire large document blobs.',
      'For complex analytical queries, consider raw MongoDB aggregation commands via prisma.$runCommandRaw if the Prisma abstraction generates sub-optimal pipelines.'
    ]
  },
  {
    title: 'Best roadmap to transition from Junior Frontend to Full-Stack Engineer?',
    content: 'I have been working with React and Tailwind CSS for about a year and feel comfortable with UI development. I want to expand into backend architecture (Node.js, databases, Docker, API design). What courses or milestones on Skillority helped you bridge this gap most effectively?',
    tags: ['career-advice', 'fullstack', 'nodejs', 'learning'],
    comments: [
      'Check out the "Building Scalable RESTful & GraphQL APIs with Express and Prisma" course here on Skillority! It gives you the exact mental model for relational & document modeling.',
      'Learn how HTTP works thoroughly: status codes, headers, cookie-based sessions vs JWT, CORS, and rate limiting.',
      'Try building an authenticated project from scratch without any meta-frameworks once, just Express and a database. You will appreciate what frameworks do under the hood.'
    ]
  },
  {
    title: 'Docker in development: How do you handle hot reloading without high CPU usage on Windows?',
    content: 'When mounting host volumes into Docker containers for Next.js and Node.js with WSL2, I occasionally see vmmem taking significant RAM and CPU during file watching. Anyone have tips for optimal WSL2 and Docker Desktop configurations?',
    tags: ['docker', 'devops', 'wsl2', 'tooling'],
    comments: [
      'Crucial tip: keep your source code inside the Linux WSL2 filesystem (~/projects) instead of mounting from /mnt/c/! Cross-OS filesystem event translation causes the slowdown.',
      'Add a .wslconfig file in your Windows user directory limiting WSL2 memory to 50% or 60% of total host RAM.',
      'Make sure your node_modules is excluded from the volume bind mount using an anonymous volume.'
    ]
  },
  {
    title: 'Showcase: Built a real-time collaborative code editor using WebSockets and Skillority courses!',
    content: 'Hey community! After finishing the Real-Time Web Applications course, I built a browser-based collaborative markdown editor where multiple peers can type simultaneously with operational transformation and live cursor tracking. Would love your feedback and code review on my GitHub repo!',
    tags: ['showcase', 'websockets', 'projects', 'frontend'],
    comments: [
      'Just tried the demo, the cursor synchronization is super smooth! How did you handle network reconnects when someone loses Wi-Fi?',
      'Awesome project! Adding syntax highlighting for Python and TypeScript would take this to the next level.',
      'Great work! This is the exact kind of project that wows recruiters in PFE technical interviews.'
    ]
  },
  {
    title: 'Which mobile framework should a student learn in 2026: Flutter or React Native?',
    content: 'I want to build cross-platform mobile apps for my graduation project. Some seniors swear by Flutter and Dart, while others recommend React Native with Expo Router because of shared TypeScript knowledge. What is the current industry demand in Tunisia and Europe?',
    tags: ['mobile', 'flutter', 'react-native', 'career-advice'],
    comments: [
      'If you already know React and TypeScript, React Native with Expo is a no-brainer. You will ship 3x faster and reuse your web mental models.',
      'Flutter is huge in Tunisia and MENA startups right now because of its single-codebase UI consistency across Android and iOS.',
      'Honestly, both have great job markets. Pick the language you enjoy writing more: Dart or TypeScript!'
    ]
  },
  {
    title: 'Understanding System Design: When to choose Kafka vs RabbitMQ vs Redis Streams?',
    content: 'I am studying distributed systems architecture and want to make sure I understand the practical tradeoffs between RabbitMQ (AMQP message broker), Apache Kafka (distributed event log), and Redis Streams. In what scenarios would you choose one over the others?',
    tags: ['system-design', 'architecture', 'kafka', 'redis'],
    comments: [
      'Use RabbitMQ when you need complex routing rules (topic exchanges, direct exchanges) and traditional worker task queues where messages are discarded once acknowledged.',
      'Use Kafka when you have high-throughput event streaming, need replayability of past events, or have multiple independent consumer groups reading the same stream at their own pace.',
      'Redis Streams is fantastic for lightweight pub/sub with persistence when you already have Redis in your infrastructure stack and don’t want the operational overhead of a Kafka cluster.'
    ]
  },
  {
    title: 'How to prepare for System Design interviews as a junior/mid engineer?',
    content: 'Most tech companies are now including a 45-minute system design or architecture discussion even for junior and mid-level roles. What are the best resources and structures for approaching these questions without getting overwhelmed?',
    tags: ['system-design', 'interviews', 'careers'],
    comments: [
      'Structure is everything! Always start by clarifying requirements: functional requirements, non-functional requirements (read vs write heavy, latency, availability), and back-of-the-envelope calculations.',
      'Draw the high-level diagram first (Client -> CDN -> Load Balancer -> Web Server -> Database) before diving into deep components like caching or queues.',
      'Take the High-Performance System Design course here on Skillority — the walkthroughs of URL Shortener and Notification System are spot on.'
    ]
  },
  {
    title: 'Why clean code and automated testing saves your sanity in large teams',
    content: 'After spending the last week debugging a production regression caused by an untested side effect, I cannot emphasize enough the importance of unit tests and clear boundaries. Even just having a 15-minute Jest test suite that runs on pull requests prevents 80% of preventable defects.',
    tags: ['testing', 'best-practices', 'software-engineering'],
    comments: [
      'Preach! Tests aren’t written for the code you write today; they are written for the engineer who has to refactor it 6 months from now.',
      'Combine Vitest for unit tests with Playwright for 3 or 4 critical happy paths (e.g. login, payment, course enrollment). That gives you immense deployment confidence.'
    ]
  },
  {
    title: 'How to structure your Next.js + Express monorepo for your final-year PFE project',
    content: 'Several teams in our cohort are starting their PFE builds. Are you keeping frontend and backend in separate repos or using pnpm workspaces with shared Zod schemas?',
    tags: ['questions', 'nextjs', 'architecture', 'pfe'],
    comments: [
      'pnpm workspaces make sharing validation schemas and TypeScript interfaces super clean without maintaining duplicate types.',
      'Keep separate deployment configs (Dockerfiles or Vercel + Render) so you can scale or redeploy the backend independently.'
    ]
  },
  {
    title: 'Study Group: Preparing for AWS Solutions Architect & Kubernetes CKA together',
    content: 'Looking for 5-8 motivated learners from Tunis, Sousse, Sfax, or remote to meet twice a week on Discord/Meet for hands-on labs covering VPC networking, IAM least privilege, EKS, and Helm charts.',
    tags: ['study_groups', 'aws', 'kubernetes', 'devops'],
    comments: [
      'Count me in! Currently finishing Chapter 4 of the Kubernetes course on Skillority.',
      'Happy to join for the Terraform + VPC networking sessions next Tuesday evening.',
      'Sharing our lab notes in a public GitHub repo after each study session would help everyone track progress.'
    ]
  },
  {
    title: 'Showcase: Built a Tunisian public transit route planner with React Native & PostGIS',
    content: 'Over the past 8 weeks I combined geospatial queries in PostgreSQL/PostGIS with Expo Router to estimate bus and metro arrival windows across Greater Tunis. Feedback on the offline caching strategy is welcome!',
    tags: ['showcase', 'react-native', 'postgis', 'mobile'],
    comments: [
      'The offline schedule cache for metro lines is genuinely useful! Did you use SQLite via expo-sqlite?',
      'Impressive UI! Adding GTFS-style stop accessibility indicators would make this an awesome portfolio case study.'
    ]
  },
  {
    title: 'Debugging CORS, SameSite cookies, and JWT refresh rotation in local development',
    content: 'Whenever an HttpOnly refresh cookie works on localhost:3000 -> localhost:5000 in Chromium but fails after reverse proxying, what checklist do you inspect first?',
    tags: ['questions', 'security', 'authentication', 'backend'],
    comments: [
      'Verify Access-Control-Allow-Credentials: true is set with an explicit origin (never wildcard *), and use credentials: include on fetch.',
      'Check cookie path and SameSite attribute: SameSite=Lax works cleanly when frontend and API share the same eTLD+1 site via a gateway.'
    ]
  },
  {
    title: 'Career Advice: Should Tunisian engineering graduates target PFE at startups or multinationals?',
    content: 'I received internship interviews from both a fast-growing AI startup at Lac 2 and an international financial software company in Ariana. How do you weigh mentorship, learning speed, and CDI conversion?',
    tags: ['career_advice', 'pfe-internship', 'tunisia-tech'],
    comments: [
      'Startups give you broader ownership (frontend, API, CI/CD, deployment), while enterprise firms expose you to strict code reviews, Jira workflows, and compliance.',
      'Ask both teams who your daily technical mentor will be and what production system you will actually touch during months 2 to 6.'
    ]
  },
  {
    title: 'Showcase: Open-source Arabic & French invoice OCR extractor with Python & FastAPI',
    content: 'Created a bilingual document parsing service for SME accounting workflows using PaddleOCR, Tesseract fine-tuning, and Pydantic validation. Benchmark accuracy jumped from 78% to 94% after deskewing.',
    tags: ['showcase', 'python', 'ocr', 'ai'],
    comments: [
      'Deskewing and adaptive thresholding always give huge gains on smartphone-captured receipts. Great benchmark writeup!',
      'Are you exposing an async webhook callback for multi-page PDF batches?'
    ]
  },
  {
    title: 'Study Group: Competitive Programming & Data Structures weekly practice (Friday evenings)',
    content: 'Hosting a beginner-to-intermediate DSA circle covering sliding window, dynamic programming, trees, graphs, and recursion patterns before spring technical interviews.',
    tags: ['study_groups', 'algorithms', 'interviews'],
    comments: [
      'Would love to join! Graph BFS/DFS and DP state transitions are my weakest areas right now.',
      'Doing 2 curated medium problems per session and walking through complexity tradeoffs works way better than grinding randomly.'
    ]
  },
  {
    title: 'Why indexing foreign keys and compound predicates transformed our MongoDB p95 latency',
    content: 'One dashboard endpoint was taking 1.4 seconds at 10k documents because our filter combined status + createdAt without a compound index. Adding { status: 1, createdAt: -1 } dropped p95 down to 14ms.',
    tags: ['questions', 'mongodb', 'performance', 'database'],
    comments: [
      'Always follow the Equality-Sort-Range rule when designing MongoDB compound indexes.',
      'Running explain("executionStats") before shipping new Prisma/Mongo queries catches collection scans early.'
    ]
  },
  {
    title: 'How to craft a technical CV that passes ATS and stands out to engineering managers',
    content: 'Too many student CVs list frameworks without impact. Replaced "Worked on React app" with "Reduced checkout bundle size by 34% using code-splitting and Suspense" and tripled my interview callbacks.',
    tags: ['career_advice', 'resume', 'interviews'],
    comments: [
      'Quantifiable metrics + links to live deployed demos + readable READMEs make a massive difference for junior applicants.',
      'Keep it cleanly structured to 1 page for internships and junior roles so recruiters can scan your stack in 15 seconds.'
    ]
  },
  {
    title: 'Prompt injection & RAG grounding: lessons learned deploying internal company chatbots',
    content: 'When building retrieval-augmented generation over internal HR docs, hybrid BM25 + dense embeddings plus strict citation verification eliminated 90% of hallucinated policy answers.',
    tags: ['questions', 'rag', 'llm', 'ai'],
    comments: [
      'Chunking by semantic headings instead of fixed 500-token slices also preserves table and list context dramatically.',
      'Log retrieved chunk IDs with every answer so reviewers can audit why the model answered a specific way.'
    ]
  },
  {
    title: 'Showcase: Figma Design Token compiler outputting CSS Variables & Tailwind v4 themes',
    content: 'Built a lightweight CLI that fetches Figma variables JSON, validates WCAG AA contrast pairs automatically, and generates semantic CSS custom properties with zero runtime cost.',
    tags: ['showcase', 'design-systems', 'figma', 'accessibility'],
    comments: [
      'Automated contrast checking right in the token build pipeline saves so many late QA accessibility bugs!',
      'Love how cleanly semantic tokens bridge designers and frontend developers.'
    ]
  },
  {
    title: 'Study Group: UI/UX Portfolio Critique & Case Study Storytelling Cohort',
    content: 'If you are a design learner refining your Figma case studies for UX/Product Designer roles, drop your drafts here so we can review problem framing, user flows, and usability metrics together.',
    tags: ['study_groups', 'ui-ux', 'figma', 'portfolio'],
    comments: [
      'Joining! I am wrapping up my mobile banking onboarding redesign case study this weekend.',
      'Focusing on the "why behind the layout change" rather than just Dribbble mockups is what interviewers look for.'
    ]
  },
  {
    title: 'Zero-downtime database migrations and backward-compatible API versioning tips',
    content: 'When evolving Prisma schemas or REST contracts with active mobile clients, adopt expand-and-contract migrations: add optional fields first, backfill, switch readers, then retire legacy columns later.',
    tags: ['questions', 'architecture', 'prisma', 'devops'],
    comments: [
      'Contract-first API testing with Zod/OpenAPI prevents accidental breaking changes across frontend and backend PRs.',
      'Feature flags paired with additive schema updates make rollbacks completely painless.'
    ]
  },
  {
    title: 'Career Advice: Transitioning from Manual QA to SDET / Test Automation Engineering',
    content: 'For testers aiming to move into automation with Playwright, TypeScript, and CI pipelines, which foundational CS and testing patterns gave you the biggest leap forward?',
    tags: ['career_advice', 'testing', 'playwright', 'qa'],
    comments: [
      'Master Page Object patterns, deterministic API fixture seeding, and isolating flaky selectors with data-testid or accessible roles.',
      'Start by automating the 5 highest-business-risk user journeys in your existing product and wiring them into GitHub Actions.'
    ]
  },
  {
    title: 'Showcase: Real-time IoT MQTT telemetry dashboard for smart agriculture sensors',
    content: 'Connected ESP32 soil-moisture nodes via EMQX broker to a Node.js worker ingesting readings into MongoDB time-series collections, complete with threshold alerts in Next.js.',
    tags: ['showcase', 'iot', 'mqtt', 'nodejs'],
    comments: [
      'Did you buffer readings on the ESP32 flash when GSM connectivity drops in rural zones?',
      'Great practical project for Tunisian agritech startups — solar power budgeting would be a cool follow-up post.'
    ]
  },
  {
    title: 'Git rebase vs merge --squash: what workflow works best in 4-to-8 engineer teams?',
    content: 'Curious how teams here keep git history clean for bisecting regressions without intimidating junior teammates with interactive rebase conflicts.',
    tags: ['questions', 'git', 'workflows', 'engineering'],
    comments: [
      'Squash-and-merge PRs onto main + rebasing your own local feature branch keeps main linear and bisect-friendly without rewriting shared history.',
      'Always pair PR merges with descriptive commit titles following Conventional Commits.'
    ]
  },
  {
    title: 'Study Group: Full-Stack Cybersecurity — OWASP Top 10 & Secure Code Review Labs',
    content: 'Organizing a hands-on security study group walking through IDOR, SSRF, SQL/NoSQL injection, XSS sanitization, and rate-limiting hardened Express APIs.',
    tags: ['study_groups', 'cybersecurity', 'owasp', 'nodejs'],
    comments: [
      'Really needed this! Object-level authorization checks (BOLA/IDOR) are often overlooked in student backends.',
      'Count me in — happy to walk through Helmet CSP headers and Zod strict validation labs.'
    ]
  },
  {
    title: 'How much math do you really need for Applied ML vs ML Research roles?',
    content: 'Many beginners freeze thinking they need PhD-level real analysis before training their first Scikit-Learn or PyTorch model. Here is a practical breakdown of linear algebra, probability, and calculus that actually pays off.',
    tags: ['career_advice', 'machine-learning', 'data-science', 'python'],
    comments: [
      'Matrix multiplication intuition, gradient descent, Bayes rule, and bias-variance tradeoff cover 90% of day-to-day applied ML.',
      'Start building real projects early and go deeper into the math whenever a model behaves unexpectedly.'
    ]
  },
  {
    title: 'Showcase: Accessible Component Library built with Radix Primitives and Tailwind',
    content: 'Released a 22-component starter kit with full keyboard focus traps, ARIA live regions, dark/light theme parity, and Storybook visual regression snapshots.',
    tags: ['showcase', 'accessibility', 'react', 'tailwind'],
    comments: [
      'Keyboard trap management in nested modals and drawers is always tricky — awesome that you tested it with NVDA and VoiceOver!',
      'Starred! The Combobox with async search announcements looks super clean.'
    ]
  },
  {
    title: 'Using React Server Components effectively without falling into client-bundle bloat',
    content: 'Keep data fetching and heavy Markdown/syntax highlighters in Server Components, and push "use client" leaves down to interactive buttons, forms, and charts.',
    tags: ['questions', 'nextjs', 'react', 'performance'],
    comments: [
      'Inspecting the Next.js build route chunk sizes in CI stops accidental client bundle regressions before they hit main.',
      'Passing children props from a Server Component inside a Client wrapper is the cleanest pattern to master.'
    ]
  },
  {
    title: 'Career Advice: Negotiating your first junior engineering offer and evaluating growth',
    content: 'Beyond base salary, look closely at code review culture, hardware allowance, mentorship budget, English/technical communication exposure, and realistic promotion paths.',
    tags: ['career_advice', 'offers', 'careers', 'mentorship'],
    comments: [
      'Always negotiate respectfully with market data and enthusiasm for the role — the worst polite answer is simply holding the original band.',
      'Ask what success looks like in your first 90 days during the final conversation with the hiring manager.'
    ]
  }
];
