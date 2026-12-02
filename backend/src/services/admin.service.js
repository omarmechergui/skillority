import prisma from '../config/database.js';

export async function listUsers({ role, isActive, search, page = 1, limit = 20 }) {
  const safeLimit = Math.max(1, Math.min(parseInt(limit, 10) || 20, 100));
  const safePage = Math.max(1, parseInt(page, 10) || 1);
  const where = {};
  if (role) where.role = role;
  if (isActive !== undefined) where.isActive = isActive === 'true' || isActive === true;
  if (search) {
    where.OR = [
      { email: { contains: search, mode: 'insensitive' } },
      { profile: { firstName: { contains: search, mode: 'insensitive' } } },
      { profile: { lastName: { contains: search, mode: 'insensitive' } } },
    ];
  }

  const [total, users] = await Promise.all([
    prisma.user.count({ where }),
    prisma.user.findMany({
      where,
      skip: (safePage - 1) * safeLimit,
      take: safeLimit,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        email: true,
        role: true,
        isActive: true,
        isVerified: true,
        createdAt: true,
        profile: true,
      },
    }),
  ]);

  return { users, total, page: safePage, limit: safeLimit, totalPages: Math.ceil(total / safeLimit) };
}

export async function getUserById(userId) {
  return prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      role: true,
      isActive: true,
      isVerified: true,
      createdAt: true,
      updatedAt: true,
      profile: true,
      wallet: { select: { balance: true } },
      _count: {
        select: {
          enrollments: true,
          coursesAuthored: true,
          applications: true,
          companyOpportunities: true,
          certificates: true,
        },
      },
    },
  });
}

export async function updateUserStatus(userId, { isActive }) {
  // If deactivating, increment tokenVersion to immediately revoke all active JWT sessions
  return prisma.user.update({
    where: { id: userId },
    data: {
      isActive,
      ...(isActive === false ? { tokenVersion: { increment: 1 } } : {}),
    },
    select: {
      id: true,
      email: true,
      role: true,
      isActive: true,
      tokenVersion: true,
    },
  });
}

export async function getCourseReviewQueue() {
  return prisma.course.findMany({
    where: { status: 'PENDING_REVIEW' },
    include: {
      instructor: { select: { email: true, profile: true } },
      chapters: {
        include: {
          lessons: { select: { id: true, title: true, order: true } },
        },
      },
    },
    orderBy: { updatedAt: 'desc' },
  });
}

export async function getPlatformStatistics() {
  const [
    totalUsers,
    totalStudents,
    totalInstructors,
    totalCompanies,
    totalCourses,
    publishedCourses,
    approvedCourses,
    rejectedCourses,
    draftCourses,
    totalEnrollments,
    pendingReviews,
    walletAggregate,
    totalWallets,
    totalTransactions,
    recentCourses,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { role: 'STUDENT' } }),
    prisma.user.count({ where: { role: 'INSTRUCTOR' } }),
    prisma.user.count({ where: { role: 'COMPANY' } }),
    prisma.course.count(),
    prisma.course.count({ where: { status: 'PUBLISHED' } }),
    prisma.course.count({ where: { status: 'APPROVED' } }),
    prisma.course.count({ where: { status: 'REJECTED' } }),
    prisma.course.count({ where: { status: 'DRAFT' } }),
    prisma.enrollment.count(),
    prisma.course.count({ where: { status: 'PENDING_REVIEW' } }),
    prisma.wallet.aggregate({ _sum: { balance: true } }),
    prisma.wallet.count(),
    prisma.walletTransaction.count(),
    prisma.course.findMany({
      take: 6,
      orderBy: { updatedAt: 'desc' },
      select: {
        id: true,
        title: true,
        status: true,
        category: true,
        updatedAt: true,
        instructor: { select: { email: true, profile: { select: { firstName: true, lastName: true } } } },
      },
    }),
  ]);

  return {
    users: { total: totalUsers, students: totalStudents, instructors: totalInstructors, companies: totalCompanies },
    courses: {
      total: totalCourses,
      pendingReview: pendingReviews,
      published: publishedCourses,
      approved: approvedCourses,
      rejected: rejectedCourses,
      draft: draftCourses,
    },
    enrollments: { total: totalEnrollments },
    economy: {
      circulatingCoins: walletAggregate?._sum?.balance ?? 0,
      totalWallets,
      totalTransactions,
    },
    recentCourses,
  };
}

export async function getReportsAnalytics() {
  const [
    stats,
    totalOpportunities,
    openOpportunities,
    totalApplications,
    totalCertificates,
    totalPosts,
  ] = await Promise.all([
    getPlatformStatistics(),
    prisma.opportunity.count(),
    prisma.opportunity.count({ where: { status: 'PUBLISHED', isOpen: true } }),
    prisma.application.count(),
    prisma.certificate.count(),
    prisma.communityPost.count(),
  ]);

  return {
    ...stats,
    careers: {
      totalOpportunities,
      openOpportunities,
      totalApplications,
    },
    learning: {
      totalCertificates,
      totalCommunityPosts: totalPosts,
    },
  };
}
