import prisma from '../config/database.js';

export async function searchTalentPool({ search, skill, major, page = 1, limit = 12 } = {}) {
  const safeLimit = Math.max(1, Math.min(parseInt(limit, 10) || 12, 50));
  const safePage = Math.max(1, parseInt(page, 10) || 1);

  const profileWhere = {};
  if (skill) {
    profileWhere.skills = { has: skill };
  }
  if (major) {
    profileWhere.major = { contains: major, mode: 'insensitive' };
  }

  const where = {
    role: 'STUDENT',
    isActive: true,
    profile: { isNot: null },
  };

  if (search) {
    where.OR = [
      { profile: { firstName: { contains: search, mode: 'insensitive' } } },
      { profile: { lastName: { contains: search, mode: 'insensitive' } } },
      { profile: { major: { contains: search, mode: 'insensitive' } } },
      { profile: { university: { contains: search, mode: 'insensitive' } } },
      { profile: { bio: { contains: search, mode: 'insensitive' } } },
    ];
  }

  if (Object.keys(profileWhere).length > 0) {
    where.profile = { ...where.profile, is: profileWhere };
  }

  const [total, students] = await Promise.all([
    prisma.user.count({ where }),
    prisma.user.findMany({
      where,
      skip: (safePage - 1) * safeLimit,
      take: safeLimit,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        createdAt: true,
        profile: {
          select: {
            firstName: true,
            lastName: true,
            avatar: true,
            bio: true,
            skills: true,
            university: true,
            major: true,
            graduationYear: true,
            interests: true,
          },
        },
        _count: {
          select: {
            certificates: true,
            enrollments: true,
          },
        },
      },
    }),
  ]);

  return { candidates: students, total, page: safePage, limit: safeLimit, totalPages: Math.ceil(total / safeLimit) };
}

export async function getPublicTalentProfile(studentId) {
  return prisma.user.findFirst({
    where: { id: studentId, role: 'STUDENT', isActive: true },
    select: {
      id: true,
      createdAt: true,
      profile: {
        select: {
          firstName: true,
          lastName: true,
          avatar: true,
          bio: true,
          skills: true,
          university: true,
          major: true,
          graduationYear: true,
          interests: true,
          learningGoals: true,
        },
      },
      certificates: {
        select: {
          id: true,
          credentialId: true,
          type: true,
          issuedAt: true,
          course: { select: { title: true, category: true } },
        },
        orderBy: { issuedAt: 'desc' },
        take: 10,
      },
      _count: {
        select: { enrollments: true, certificates: true },
      },
    },
  });
}

export async function getSavedCandidates(companyId) {
  const saved = await prisma.savedCandidate.findMany({
    where: { companyId },
    orderBy: { createdAt: 'desc' },
  });
  if (saved.length === 0) return [];

  const studentIds = saved.map((s) => s.studentId);
  const students = await prisma.user.findMany({
    where: { id: { in: studentIds }, role: 'STUDENT', isActive: true },
    select: {
      id: true,
      profile: {
        select: {
          firstName: true,
          lastName: true,
          avatar: true,
          bio: true,
          skills: true,
          university: true,
          major: true,
          graduationYear: true,
        },
      },
      _count: { select: { certificates: true } },
    },
  });
  const studentMap = new Map(students.map((s) => [s.id, s]));

  return saved
    .map((item) => ({
      id: item.id,
      studentId: item.studentId,
      note: item.note,
      savedAt: item.createdAt,
      student: studentMap.get(item.studentId) || null,
    }))
    .filter((item) => item.student !== null);
}

export async function saveCandidate(companyId, studentId, note = null) {
  const student = await prisma.user.findFirst({
    where: { id: studentId, role: 'STUDENT', isActive: true },
    select: { id: true },
  });
  if (!student) throw new Error('STUDENT_NOT_FOUND');

  return prisma.savedCandidate.upsert({
    where: { companyId_studentId: { companyId, studentId } },
    update: { ...(note !== null ? { note } : {}) },
    create: { companyId, studentId, note },
  });
}

export async function removeSavedCandidate(companyId, studentId) {
  return prisma.savedCandidate.deleteMany({
    where: { companyId, studentId },
  });
}

export async function getSavedOpportunities(studentId) {
  const saved = await prisma.savedOpportunity.findMany({
    where: { studentId },
    orderBy: { createdAt: 'desc' },
  });
  if (saved.length === 0) return [];

  const oppIds = saved.map((s) => s.opportunityId);
  const opps = await prisma.opportunity.findMany({
    where: { id: { in: oppIds } },
    include: {
      company: {
        select: {
          id: true,
          profile: { select: { companyName: true, industry: true, avatar: true } },
        },
      },
    },
  });
  const oppMap = new Map(opps.map((o) => [o.id, o]));

  return saved
    .map((item) => ({
      id: item.id,
      opportunityId: item.opportunityId,
      savedAt: item.createdAt,
      opportunity: oppMap.get(item.opportunityId) || null,
    }))
    .filter((item) => item.opportunity !== null);
}

export async function saveOpportunity(studentId, opportunityId) {
  const opp = await prisma.opportunity.findUnique({ where: { id: opportunityId }, select: { id: true } });
  if (!opp) throw new Error('OPPORTUNITY_NOT_FOUND');

  return prisma.savedOpportunity.upsert({
    where: { studentId_opportunityId: { studentId, opportunityId } },
    update: {},
    create: { studentId, opportunityId },
  });
}

export async function removeSavedOpportunity(studentId, opportunityId) {
  return prisma.savedOpportunity.deleteMany({
    where: { studentId, opportunityId },
  });
}
