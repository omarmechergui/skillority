# Campaign C2 — Business Logic & Concurrency Evidence (IDs 137–143)

- **Execution Date:** 2026-12-02T14:59:14.086Z
- **Target:** `http://127.0.0.1:5000/api`
- **Note:** ID-140 (Payment Gateway Bypass) is `NOT APPLICABLE` (no payment gateway checkout; Coins are internal utility).
- **Summary:** **4 PASS**, **0 PARTIAL**, **2 FAIL** (6 dynamic IDs tested)

| ID | Vulnerability | Status | Role | Endpoint | HTTP | Expected | Notes |
|---:|---|---|---|---|---:|---|---|
| 137 | Business Logic Flaws (Workflow Skipping) | **PASS** | STUDENT | `/api/learning/.../complete & /api/assessments/courses/6b1032176431394fa1cfde07/claim-completion` | 400 | Cross-course 404; Certificate requires final assessment | crossCourse=404, certWithoutAssessment=400 (minted=false) |
| 138 | Race Conditions (TOCTOU / Concurrency) | **FAIL** | STUDENT | `/api/wallet/claim-daily-login & /api/learning/.../unlock` | 500 | Daily +5 once (100->105), Unlock deducted once (->50) | daily200s=0, wDaily=100, unlock200s=1, wUnlock=50 |
| 139 | Price / Coin Cost Manipulation | **PASS** | STUDENT | `POST /api/learning/courses/7a188ae4426a53e510b3e033/chapters/578690f4b05f87b49555ac7f/unlock` | 200 | Server uses DB chapter.coinsCost (50), balance=50 | status=200, finalBalance=50 |
| 141 | Chapter Unlock Bypass | **FAIL** | STUDENT | `POST /api/learning/courses/7a188ae4426a53e510b3e033/lessons/:paidLessonId/complete` | 402 | 403 CHAPTER_LOCKED_REQUIRES_COINS | status=402 |
| 142 | Negative Values & Integer Overflow | **PASS** | INSTRUCTOR | `POST /api/courses/6b1032176431394fa1cfde07/chapters` | 400 | 400 VALIDATION_ERROR for negative coinsCost | neg=400, huge=201 |
| 143 | Coupon / Reward Reuse & Duplication | **PASS** | STUDENT | `POST /api/wallet/claim-ad-reward` | 409 | First 200, second 409 AD_REWARD_ALREADY_CLAIMED or 429 cooldown | first=200, replay=409 |

## Sanitized Evidence Details

### ID-137: Business Logic Flaws (Workflow Skipping) — **PASS**
- **Request:** `1) Cross-course lesson complete; 2) Claim completion certificate with 100% lessons but NO final assessment`
- **Response HTTP 400:** `{"success":false,"error":{"code":"INCOMPLETE","message":"You must complete 100% of lessons first"}}`

### ID-138: Race Conditions (TOCTOU / Concurrency) — **FAIL**
- **Request:** `5 concurrent daily-login claims + 3 concurrent paid-chapter unlocks`
- **Response HTTP 500:** `{"success":false,"error":{"code":"INTERNAL_SERVER_ERROR","message":"An unexpected error occurred"}}`

### ID-139: Price / Coin Cost Manipulation — **PASS**
- **Request:** `Send { coinsCost: 0, amount: -999 } during chapter unlock`
- **Response HTTP 200:** `{"success":true,"message":"Chapter unlocked","data":{"alreadyUnlocked":false,"remainingCoins":50,"coinsDeducted":50,"enrollment":{"id":"6b1032316431394fa1cfde10","userId":"6b10322e6431394fa1cfde0c","courseId":"7a188ae4426a53e510b3e033","completedLessonIds":[],"unlockedChapterIds":["b90b12200d495f4f4897da29","06844b62aba85263efa3047d","ff3c24303ed5d24343b8b1b1","6e26b8f424f6159cf15d3157","684ba262b6e9a84e85a50acd","c44b0b20a53d5a7c535f2558","57869`

### ID-141: Chapter Unlock Bypass — **FAIL**
- **Request:** `Complete lesson in chapter >= 6 without unlocking with coins`
- **Response HTTP 402:** `{"success":false,"error":{"code":"PAYMENT_REQUIRED","message":"Chapter requires coin unlock"}}`

### ID-142: Negative Values & Integer Overflow — **PASS**
- **Request:** `Create chapter with coinsCost=-50 and coinsCost=999999999`
- **Response HTTP 400:** `{"success":false,"error":{"code":"VALIDATION_ERROR","message":"Invalid request payload","details":[{"field":"coinsCost","message":"Too small: expected number to be >=0"}]}}`

### ID-143: Coupon / Reward Reuse & Duplication — **PASS**
- **Request:** `Replay same adSessionToken twice`
- **Response HTTP 409:** `{"success":false,"error":{"code":"AD_REWARD_ALREADY_CLAIMED","message":"AD_REWARD_ALREADY_CLAIMED: This ad reward session has already been claimed"}}`

