import { z } from 'zod';

const OBJECT_ID_REGEX = /^[a-fA-F0-9]{24}$/;

/**
 * Validates that a string is a valid 24-character MongoDB ObjectId hex string.
 */
export function isValidObjectId(value) {
  return typeof value === 'string' && OBJECT_ID_REGEX.test(value);
}

/**
 * Safely coerces an untrusted Express query parameter to a clean string,
 * rejecting objects/arrays (NoSQL operator injection) and stripping null bytes.
 */
export function sanitizeQueryString(value) {
  if (typeof value !== 'string') return undefined;
  const cleaned = value.replace(/\0/g, '').trim();
  return cleaned.length > 0 ? cleaned : undefined;
}

/**
 * Validates that a URL string uses only http: or https: schemes,
 * blocking javascript:, data:, vbscript:, and file: XSS/SSRF vectors.
 */
export function isSafeHttpUrl(value) {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * Reusable Zod schema for optional http/https URLs (allows empty string '').
 */
export function safeOptionalHttpUrlSchema(label = 'URL', maxLen = 500) {
  return z
    .string()
    .trim()
    .max(maxLen, `${label} cannot exceed ${maxLen} characters`)
    .refine((val) => val === '' || isSafeHttpUrl(val), {
      message: `${label} must be a valid http:// or https:// URL`,
    })
    .optional();
}
