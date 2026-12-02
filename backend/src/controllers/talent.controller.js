import * as talentService from '../services/talent.service.js';
import { sanitizeQueryString } from '../utils/validation.js';

export async function searchTalent(req, res, next) {
  try {
    const result = await talentService.searchTalentPool({
      search: sanitizeQueryString(req.query.search),
      skill: sanitizeQueryString(req.query.skill),
      major: sanitizeQueryString(req.query.major),
      page: Number(req.query.page) || 1,
      limit: Number(req.query.limit) || 12,
    });
    return res.status(200).json({ success: true, data: result.candidates, meta: result });
  } catch (err) {
    next(err);
  }
}

export async function getTalentProfile(req, res, next) {
  try {
    const candidate = await talentService.getPublicTalentProfile(req.params.studentId);
    if (!candidate) {
      return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Candidate not found' } });
    }
    return res.status(200).json({ success: true, data: candidate });
  } catch (err) {
    next(err);
  }
}

export async function listSavedCandidates(req, res, next) {
  try {
    const list = await talentService.getSavedCandidates(req.user.id);
    return res.status(200).json({ success: true, data: list });
  } catch (err) {
    next(err);
  }
}

export async function saveCandidate(req, res, next) {
  try {
    const saved = await talentService.saveCandidate(req.user.id, req.params.studentId, req.body?.note ?? null);
    return res.status(201).json({ success: true, data: saved });
  } catch (err) {
    if (err.message === 'STUDENT_NOT_FOUND') {
      return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Student not found' } });
    }
    next(err);
  }
}

export async function unsaveCandidate(req, res, next) {
  try {
    await talentService.removeSavedCandidate(req.user.id, req.params.studentId);
    return res.status(200).json({ success: true, message: 'Candidate removed from saved list' });
  } catch (err) {
    next(err);
  }
}

export async function listSavedOpportunities(req, res, next) {
  try {
    const list = await talentService.getSavedOpportunities(req.user.id);
    return res.status(200).json({ success: true, data: list });
  } catch (err) {
    next(err);
  }
}

export async function saveOpportunity(req, res, next) {
  try {
    const saved = await talentService.saveOpportunity(req.user.id, req.params.opportunityId);
    return res.status(201).json({ success: true, data: saved });
  } catch (err) {
    if (err.message === 'OPPORTUNITY_NOT_FOUND') {
      return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Opportunity not found' } });
    }
    next(err);
  }
}

export async function unsaveOpportunity(req, res, next) {
  try {
    await talentService.removeSavedOpportunity(req.user.id, req.params.opportunityId);
    return res.status(200).json({ success: true, message: 'Opportunity removed from saved list' });
  } catch (err) {
    next(err);
  }
}
