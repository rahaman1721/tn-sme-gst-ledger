import type { GstRate } from './types.ts';

const ALLOWED_HSN_LENGTHS = new Set([4, 6, 8]);
const ALLOWED_GST_RATES = new Set<number>([0, 5, 12, 18, 28]);

export function validateHsnAndRate(hsnCode: string, gstRate: number): { valid: boolean; reason: string } {
  const clean = hsnCode.trim();
  if (!/^\d+$/.test(clean) || !ALLOWED_HSN_LENGTHS.has(clean.length)) {
    return { valid: false, reason: 'HSN/SAC code must be numeric with 4, 6, or 8 digits.' };
  }
  if (!ALLOWED_GST_RATES.has(gstRate)) {
    return { valid: false, reason: `GST rate ${gstRate}% is not a standard Indian GST slab (0, 5, 12, 18, 28).` };
  }
  return { valid: true, reason: 'Valid HSN/SAC & GST slab.' };
}

export function normalizeGstRate(rawPercent: number): GstRate {
  if (!ALLOWED_GST_RATES.has(rawPercent)) {
    throw new Error(`Invalid GST rate slab: ${rawPercent}`);
  }
  return rawPercent as GstRate;
}
