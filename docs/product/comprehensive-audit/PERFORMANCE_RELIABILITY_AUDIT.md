# Skillority — Performance & Reliability Audit

**Build Check:** `pnpm build:frontend` (`next build --webpack`) succeeded in `7.6s` (58/58 routes).

---

## 1. Frontend Performance & Reliability
- **Missing Error Boundaries & Route Loading:** Zero `error.jsx`, `global-error.jsx`, or `loading.jsx` files exist in `frontend/src/app/`. An uncaught render error in any page crashes the component tree without a graceful fallback.
- **Duplicate/Redundant Initial Fetches:** `DashboardShell.jsx:70-85` fetches `walletApi.getBalance()` if `user.wallet` is missing, while `student/dashboard` and `student/wallet` also fetch `walletApi.getWallet()`.
- **Oversized Client Components:** `student/community/page.jsx` (601 LOC), `student/settings/page.jsx` (577 LOC), and `student/wallet/page.jsx` (548 LOC) bundle large JSX trees into single client components.
- **Single-Flight 401 Refresh (`apiClient.js:21-28`):** Properly prevents concurrent 401 refresh storms via `activeRefreshPromise` mutex.

## 2. Backend Performance & Reliability
- **Pagination & Query Bounds:** `listCourses`, `listUsers`, `listPosts`, `listCareerPaths`, and `getUserConversations` (`take: 200`) / `getUserNotifications` (`take: 50`) enforce upper bounds.
- **Unbounded Query Risk (`messaging.service.js:46-57`):** `getConversationMessages` fetches all messages in a `conversationId` with no `take` limit or cursor pagination.
- **N+1 / Auto-Seed on Read (`career.service.js:54-65`):** `listCareerPaths()` runs `count()` and loops sequential `create()` calls if empty, rather than relying solely on seed scripts.
- **Concurrent Wallet Integrity:** `unlockChapterWithCoins`, `submitChapterQuiz`, and wallet reward claims use `prisma.$transaction` with atomic `increment`/`decrement` and re-checks inside the transaction.
- **Non-Atomic Community Likes (`community.service.js:83-101`):** `togglePostLike` uses read-modify-write without a transaction.
- **RefreshToken Table Growth:** `RefreshToken` rows are marked `revoked: true` but never purged on expiration, which will grow the collection indefinitely over time.
