import type { GstinValidationResult } from './types.ts';

const GSTIN_PATTERN = /^[0-3][0-9][A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;

/**
 * Validates Indian 15-character GSTIN format (state code 01–38 + PAN + entity + Z + check char).
 */
export function validateGstin(raw: string): GstinValidationResult {
  const normalized = raw.trim().toUpperCase();
  if (!GSTIN_PATTERN.test(normalized)) {
    return {
      valid: false,
      normalized,
      stateCode: null,
      isTamilNadu: false,
      reason: 'GSTIN must be 15 alphanumeric characters matching Indian GST structure.',
    };
  }

  const stateCode = normalized.slice(0, 2);
  const stateNum = Number.parseInt(stateCode, 10);
  if (stateNum < 1 || stateNum > 38) {
    return {
      valid: false,
      normalized,
      stateCode: null,
      isTamilNadu: false,
      reason: `Unsupported GST state code "${stateCode}".`,
    };
  }

  return {
    valid: true,
    normalized,
    stateCode,
    isTamilNadu: stateCode === '33',
    reason: stateCode === '33' ? 'Valid Tamil Nadu (33) GSTIN.' : `Valid GSTIN (State ${stateCode}).`,
  };
}
