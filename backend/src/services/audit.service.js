import prisma from '../config/database.js';

const SENSITIVE_KEYS = new Set(['password', 'passwordHash', 'token', 'tokenHash', 'accessToken', 'refreshToken', 'secret']);

function sanitizeMetadata(meta) {
  if (!meta || typeof meta !== 'object') return undefined;
  const clean = {};
  for (const [k, v] of Object.entries(meta)) {
    if (!SENSITIVE_KEYS.has(k)) {
      clean[k] = v;
    }
  }
  return clean;
}

export async function recordAuditEvent({
  actorId = null,
  actorRole = null,
  action,
  category = 'GOVERNANCE',
  targetType = null,
  targetId = null,
  status = 'SUCCESS',
  metadata = null,
}) {
  try {
    return await prisma.auditLog.create({
      data: {
        actorId,
        actorRole,
        action,
        category,
        targetType,
        targetId,
        status,
        metadata: sanitizeMetadata(metadata),
      },
    });
  } catch {
    return null;
  }
}

export async function listAuditLogs({ category, search, page = 1, limit = 25 } = {}) {
  const safeLimit = Math.max(1, Math.min(parseInt(limit, 10) || 25, 100));
  const safePage = Math.max(1, parseInt(page, 10) || 1);
  const where = {};

  if (category && category !== 'ALL') {
    where.category = category;
  }
  if (search) {
    where.OR = [
      { action: { contains: search, mode: 'insensitive' } },
      { targetType: { contains: search, mode: 'insensitive' } },
      { targetId: { contains: search, mode: 'insensitive' } },
    ];
  }

  const [total, logs] = await Promise.all([
    prisma.auditLog.count({ where }),
    prisma.auditLog.findMany({
      where,
      skip: (safePage - 1) * safeLimit,
      take: safeLimit,
      orderBy: { createdAt: 'desc' },
    }),
  ]);

  return { logs, total, page: safePage, limit: safeLimit, totalPages: Math.ceil(total / safeLimit) };
}
