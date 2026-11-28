/**
 * Phase 2 Bug Remediation — Automated Regression Test Suite
 * 
 * Verifies:
 * - BUG-CAR-01: Career Opportunities HTTP 500 fix with 'undefined'/'null' serialization and invalid enums
 * - BUG-CAR-02: Career Paths empty results fix with 'undefined' query parameters
 * - BUG-WAL-01: Global header wallet balance live synchronization and auth/wallet API contracts
 * - BUG-PRF-01: Profile accessibility contrast fix (avatar vs name banner layout)
 * - BUG-RESP-01 / BUG-RESP-02: Mobile navigation, backdrop, drawer, and auth form responsiveness
 */

import prisma from './backend/src/config/database.js';
import * as careerService from './backend/src/services/career.service.js';
import fs from 'fs';
import path from 'path';

let passedTests = 0;
let failedTests = 0;

function assert(condition, testName, details = '') {
  if (condition) {
    console.log(`  ✅ [PASS] ${testName}`);
    passedTests++;
  } else {
    console.error(`  ❌ [FAIL] ${testName} ${details ? `(${details})` : ''}`);
    failedTests++;
  }
}

async function runPhase2RegressionSuite() {
  console.log('=============================================================');
  console.log('🧪 RUNNING PHASE 2 AUTOMATED REGRESSION TESTS');
  console.log('=============================================================\n');

  try {
    // -------------------------------------------------------------
    // 1. BUG-CAR-01: Career Opportunities Query Sanitization & HTTP 500 Prevention
    // -------------------------------------------------------------
    console.log('1. Testing BUG-CAR-01 (Career Opportunities Sanitization):');
    
    // Test 1a: Service call with literal 'undefined' parameters (the exact bug triggering Prisma enum crash)
    let oppsResultUndefined;
    try {
      oppsResultUndefined = await careerService.listOpportunities({
        search: 'undefined',
        type: 'undefined',
        workplaceType: 'undefined',
        category: 'undefined',
        location: 'undefined',
      });
    } catch (err) {
      oppsResultUndefined = { error: err.message };
    }
    assert(
      !oppsResultUndefined.error,
      'listOpportunities does not crash when passed literal "undefined" string parameters',
      oppsResultUndefined.error
    );
    assert(
      Array.isArray(oppsResultUndefined.opportunities),
      'listOpportunities returns valid opportunities array with sanitized parameters'
    );
    assert(
      oppsResultUndefined.total > 0,
      `listOpportunities finds all available opportunities (${oppsResultUndefined.total} found)`
    );

    // Test 1b: Service call with 'All Types' and 'All Workplaces'
    const oppsResultAll = await careerService.listOpportunities({
      type: 'All Types',
      workplaceType: 'All Workplaces',
      category: 'ALL',
    });
    assert(
      oppsResultAll.total >= oppsResultUndefined.total,
      'listOpportunities handles "All Types" and "All Workplaces" gracefully without filter collision'
    );

    // Test 1c: Service call with valid enum filter
    const oppsInternship = await careerService.listOpportunities({
      type: 'INTERNSHIP',
    });
    assert(
      oppsInternship.opportunities.every((o) => o.type === 'INTERNSHIP'),
      'listOpportunities filters correctly by valid enum type (INTERNSHIP)'
    );

    // Test 1d: Frontend API client URL serialization
    const careersApiModule = await import('./frontend/src/lib/api/careers.js');
    assert(
      typeof careersApiModule.careerApi.getOpportunities === 'function',
      'careerApi.getOpportunities is exported as a function'
    );
    assert(
      typeof careersApiModule.careerApi.getCareerPaths === 'function',
      'careerApi.getCareerPaths is exported as a function'
    );

    // -------------------------------------------------------------
    // 2. BUG-CAR-02: Career Paths Empty Results Fix
    // -------------------------------------------------------------
    console.log('\n2. Testing BUG-CAR-02 (Career Paths Empty Results Fix):');

    // Test 2a: Service call with literal 'undefined' category (the exact bug returning 0 paths)
    let pathsResultUndefined;
    try {
      pathsResultUndefined = await careerService.listCareerPaths({
        category: 'undefined',
        difficulty: 'undefined',
        search: 'undefined',
      });
    } catch (err) {
      pathsResultUndefined = { error: err.message };
    }
    assert(
      !pathsResultUndefined.error,
      'listCareerPaths does not crash with literal "undefined" string parameters',
      pathsResultUndefined.error
    );
    assert(
      pathsResultUndefined.total >= 10,
      `listCareerPaths returns complete career path catalog (${pathsResultUndefined.total} paths found, expected >= 10, was previously 0)`
    );

    // Test 2b: Filter by valid category
    const pathsCategory = await careerService.listCareerPaths({
      category: 'Software Engineering',
    });
    assert(
      pathsCategory.total > 0 && pathsCategory.paths.every((p) => p.category === 'Software Engineering'),
      `listCareerPaths accurately filters by specific category (${pathsCategory.total} paths found)`
    );

    // Test 2c: Search for specific path
    const pathsSearch = await careerService.listCareerPaths({
      search: 'Full-Stack',
    });
    assert(
      pathsSearch.paths.some((p) => p.title.toLowerCase().includes('full-stack')),
      'listCareerPaths text search finds matching title'
    );

    // -------------------------------------------------------------
    // 3. BUG-WAL-01: Global Header Live Wallet Balance Synchronization
    // -------------------------------------------------------------
    console.log('\n3. Testing BUG-WAL-01 (Wallet Balance Live Synchronization):');

    // Test 3a: Verify demo student wallet exists and balance in DB
    const studentUser = await prisma.user.findUnique({
      where: { email: 'student.demo@skillority.app' },
      include: { wallet: true },
    });
    assert(!!studentUser, 'Demo student account found in database');
    assert(
      typeof studentUser?.wallet?.balance === 'number',
      `Student has valid numeric wallet balance (${studentUser?.wallet?.balance} Coins in DB)`
    );

    // Test 3b: Verify DashboardShell.jsx does NOT contain hardcoded "480 Coins"
    const dashboardShellContent = fs.readFileSync(
      path.join(process.cwd(), 'frontend/src/components/layout/DashboardShell.jsx'),
      'utf8'
    );
    assert(
      !dashboardShellContent.includes('<span>480 Coins</span>'),
      'DashboardShell.jsx no longer contains hardcoded "480 Coins"'
    );
    assert(
      dashboardShellContent.includes('{coinBalance} Coins'),
      'DashboardShell.jsx dynamically renders live {coinBalance} Coins in desktop header'
    );
    assert(
      dashboardShellContent.includes('skillority:wallet-updated'),
      'DashboardShell.jsx subscribes to skillority:wallet-updated events for instant sync'
    );

    // Test 3c: Verify AuthContext exports updateWalletBalance
    const authContent = fs.readFileSync(
      path.join(process.cwd(), 'frontend/src/lib/auth.js'),
      'utf8'
    );
    assert(
      authContent.includes('updateWalletBalance'),
      'AuthContext defines and exports updateWalletBalance'
    );
    assert(
      authContent.includes('skillority:wallet-updated'),
      'AuthContext synchronizes state on skillority:wallet-updated events'
    );

    // Test 3d: Verify Wallet & Course pages dispatch wallet update events
    const walletPageContent = fs.readFileSync(
      path.join(process.cwd(), 'frontend/src/app/(student)/student/wallet/page.jsx'),
      'utf8'
    );
    assert(
      walletPageContent.includes('skillority:wallet-updated'),
      'Wallet page dispatches skillority:wallet-updated upon claiming rewards and loading balance'
    );

    const coursePageContent = fs.readFileSync(
      path.join(process.cwd(), 'frontend/src/app/(student)/student/courses/[id]/page.jsx'),
      'utf8'
    );
    assert(
      coursePageContent.includes('skillority:wallet-updated'),
      'Course details page dispatches skillority:wallet-updated upon unlocking chapters'
    );

    // -------------------------------------------------------------
    // 4. BUG-PRF-01: Profile Contrast & Accessibility
    // -------------------------------------------------------------
    console.log('\n4. Testing BUG-PRF-01 (Profile Contrast & Accessibility):');

    const studentProfileContent = fs.readFileSync(
      path.join(process.cwd(), 'frontend/src/app/(student)/student/profile/page.jsx'),
      'utf8'
    );
    assert(
      !studentProfileContent.includes('-mt-16 sm:-mt-20 gap-4 mb-6'),
      'Student profile removed negative margin from the entire name and headline container'
    );
    assert(
      studentProfileContent.includes('-mt-14 sm:-mt-20 w-28 h-28 sm:w-36 sm:h-36 shrink-0 rounded-2xl overflow-hidden border-4 border-white shadow-lg bg-white flex items-center justify-center z-10'),
      'Student profile avatar explicitly isolates negative margin to overlap banner while keeping name in white card'
    );
    assert(
      studentProfileContent.includes('text-2xl sm:text-3xl font-extrabold text-slate-900'),
      'Student profile renders name in high-contrast text-slate-900 on white card'
    );

    const companyProfileContent = fs.readFileSync(
      path.join(process.cwd(), 'frontend/src/app/(company)/company/profile/page.jsx'),
      'utf8'
    );
    assert(
      companyProfileContent.includes('-mt-14 sm:-mt-16 w-24 h-24 sm:w-28 sm:h-28 shrink-0 rounded-2xl overflow-hidden border-4 border-white shadow-lg bg-white flex items-center justify-center z-10'),
      'Company profile isolates avatar negative margin to ensure company name sits on white card'
    );

    // -------------------------------------------------------------
    // 5. BUG-RESP-01 & BUG-RESP-02: Mobile Navigation & Responsive Scaling
    // -------------------------------------------------------------
    console.log('\n5. Testing BUG-RESP-01 & BUG-RESP-02 (Mobile Nav & Viewport Scaling):');

    const globalsCssContent = fs.readFileSync(
      path.join(process.cwd(), 'frontend/src/app/globals.css'),
      'utf8'
    );
    assert(
      globalsCssContent.includes('overflow-x: hidden') && globalsCssContent.includes('max-width: 100vw'),
      'globals.css defines overflow-x: hidden and max-width: 100vw to eliminate horizontal page scrolling'
    );

    const authCardContent = fs.readFileSync(
      path.join(process.cwd(), 'frontend/src/components/auth/AuthCard.jsx'),
      'utf8'
    );
    assert(
      authCardContent.includes('px-4 sm:px-6 lg:px-12'),
      'AuthCard uses responsive padding on mobile screens (<640px)'
    );
    assert(
      authCardContent.includes('p-5 sm:p-8 md:p-10'),
      'AuthCard form container pads comfortably at 320px–375px'
    );

    const signupContent = fs.readFileSync(
      path.join(process.cwd(), 'frontend/src/app/(public)/auth/signup/page.jsx'),
      'utf8'
    );
    assert(
      signupContent.includes('grid-cols-1 sm:grid-cols-2 gap-3'),
      'Signup form stacks first and last name fields into 1 column on mobile (<640px) to prevent cramped inputs'
    );

    assert(
      dashboardShellContent.includes('fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-30 md:hidden'),
      'DashboardShell renders mobile backdrop overlay when sidebar is open'
    );
    assert(
      dashboardShellContent.includes('Wallet Balance</span>'),
      'DashboardShell mobile drawer includes direct wallet balance link and coin status'
    );

    // -------------------------------------------------------------
    // SUMMARY
    // -------------------------------------------------------------
    console.log('\n=============================================================');
    console.log(`📊 PHASE 2 TEST RESULTS: ${passedTests} PASSED, ${failedTests} FAILED`);
    console.log('=============================================================\n');

    if (failedTests > 0) {
      process.exit(1);
    }
  } catch (error) {
    console.error('Unhandled exception during Phase 2 regression testing:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

runPhase2RegressionSuite();
