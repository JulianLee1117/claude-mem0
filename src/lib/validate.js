const { createHash } = require('node:crypto');

/**
 * Validate Mem0 API key format
 * Note: Mem0 uses 'm0-' prefix based on common patterns
 */
function validateApiKeyFormat(key) {
  if (!key || typeof key !== 'string') {
    return { valid: false, reason: 'key is empty or not a string' };
  }
  // Mem0 API keys - accept any non-empty string for now
  // The actual validation happens server-side
  if (key.length < 10) {
    return { valid: false, reason: 'key is too short' };
  }
  if (/\s/.test(key)) {
    return { valid: false, reason: 'key contains whitespace' };
  }
  return { valid: true };
}

/**
 * Validate user ID format (replaces containerTag validation)
 */
function validateUserId(userId) {
  if (!userId || typeof userId !== 'string') {
    return { valid: false, reason: 'user_id is empty' };
  }
  if (userId.length > 100) {
    return { valid: false, reason: 'user_id exceeds 100 characters' };
  }
  if (!/^[a-zA-Z0-9_-]+$/.test(userId)) {
    return {
      valid: false,
      reason:
        'user_id contains invalid characters (only alphanumeric, underscore, hyphen allowed)',
    };
  }
  if (/^[-_]|[-_]$/.test(userId)) {
    return { valid: false, reason: 'user_id must not start or end with - or _' };
  }
  return { valid: true };
}

const CONTROL_CHAR_PATTERNS = [
  /[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g,
  /\uFEFF/g,
  /[\uFFF0-\uFFFF]/g,
];

/**
 * Sanitize content by removing control characters and limiting length
 */
function sanitizeContent(content, maxLength = 100000) {
  if (!content || typeof content !== 'string') return '';
  let sanitized = content;
  for (const pattern of CONTROL_CHAR_PATTERNS) {
    sanitized = sanitized.replace(pattern, '');
  }
  if (sanitized.length > maxLength) {
    sanitized = sanitized.slice(0, maxLength);
  }
  return sanitized;
}

/**
 * Validate content length
 */
function validateContentLength(content, minLength = 1, maxLength = 100000) {
  if (content.length < minLength) {
    return { valid: false, reason: `content below minimum length (${minLength})` };
  }
  if (content.length > maxLength) {
    return { valid: false, reason: `content exceeds maximum length (${maxLength})` };
  }
  return { valid: true };
}

const MAX_METADATA_KEYS = 50;
const MAX_KEY_LENGTH = 128;
const MAX_VALUE_LENGTH = 1024;

/**
 * Sanitize metadata object
 */
function sanitizeMetadata(metadata) {
  const sanitized = {};
  let count = 0;

  for (const [key, value] of Object.entries(metadata)) {
    if (count >= MAX_METADATA_KEYS) break;
    if (key.length > MAX_KEY_LENGTH) continue;
    if (/[^\w.-]/.test(key)) continue;

    if (typeof value === 'string') {
      sanitized[key] = value.slice(0, MAX_VALUE_LENGTH);
      count++;
    } else if (
      (typeof value === 'number' && Number.isFinite(value)) ||
      typeof value === 'boolean'
    ) {
      sanitized[key] = value;
      count++;
    }
  }

  return sanitized;
}

/**
 * Compute SHA256 hash
 */
function sha256(input) {
  return createHash('sha256').update(input).digest('hex');
}

module.exports = {
  validateApiKeyFormat,
  validateUserId,
  sanitizeContent,
  validateContentLength,
  sanitizeMetadata,
  sha256,
};
