import * as adminService from '../services/admin.service.js';
import { sanitizeQueryString } from '../utils/validation.js';

export async function listUsers(req, res, next) {
  try {
    const { role, isActive, search, page, limit } = req.query;
    const result = await adminService.listUsers({
      role: sanitizeQueryString(role),
      isActive,
      search: sanitizeQueryString(search),
      page: Number(page) || 1,
      limit: Number(limit) || 20,
    });
    return res.status(200).json({ success: true, data: result.users, meta: result });
  } catch (err) {
    next(err);
  }
}

export async function getUserById(req, res, next) {
  try {
    const user = await adminService.getUserById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'User not found' } });
    }
    return res.status(200).json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
}

export async function updateUserStatus(req, res, next) {
  try {
    const { id } = req.params;
    const { isActive } = req.body;
    if (typeof isActive !== 'boolean') {
      return res.status(400).json({ success: false, error: { code: 'BAD_REQUEST', message: 'isActive must be a boolean' } });
    }

    const updated = await adminService.updateUserStatus(id, { isActive });
    await recordAdminStatusAudit(req.user, id, isActive);
    return res.status(200).json({ success: true, message: `User status updated to ${isActive ? 'active' : 'suspended'}`, data: updated });
  } catch (err) {
    next(err);
  }
}

export async function getReviewQueue(req, res, next) {
  try {
    const queue = await adminService.getCourseReviewQueue();
    return res.status(200).json({ success: true, data: queue });
  } catch (err) {
    next(err);
  }
}

export async function getStats(req, res, next) {
  try {
    const stats = await adminService.getPlatformStatistics();
    return res.status(200).json({ success: true, data: stats });
  } catch (err) {
    next(err);
  }
}

import { listAuditLogs, recordAuditEvent } from '../services/audit.service.js';

export async function getActivityLogs(req, res, next) {
  try {
    const result = await listAuditLogs({
      category: sanitizeQueryString(req.query.category),
      search: sanitizeQueryString(req.query.search),
      page: Number(req.query.page) || 1,
      limit: Number(req.query.limit) || 25,
    });
    return res.status(200).json({ success: true, data: result.logs, meta: result });
  } catch (err) {
    next(err);
  }
}

export async function getReports(req, res, next) {
  try {
    const reports = await adminService.getReportsAnalytics();
    return res.status(200).json({ success: true, data: reports });
  } catch (err) {
    next(err);
  }
}

export async function recordAdminStatusAudit(actor, targetId, isActive) {
  return recordAuditEvent({
    actorId: actor?.id || null,
    actorRole: actor?.role || 'ADMIN',
    action: isActive ? 'USER_ACTIVATED' : 'USER_SUSPENDED',
    category: 'USER_GOVERNANCE',
    targetType: 'User',
    targetId,
    metadata: { isActive },
  });
}
