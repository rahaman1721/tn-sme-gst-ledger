export type VendorRiskTier = 'A_RELIABLE' | 'B_WATCH' | 'C_HOLD_ITC';

export interface VendorComplianceProfile {
  supplierGstin: string;
  legalName: string;
  gstinActive: boolean;
  filedReturnsLast12: number;
  onTimeReturnsLast12: number;
  gstr2bMismatchCount: number;
  totalInvoicesBilled: number;
}

export interface VendorComplianceScore {
  supplierGstin: string;
  legalName: string;
  score: number;
  tier: VendorRiskTier;
  recommendation: string;
}

/**
 * Computes a deterministic 0-100 GST compliance reliability score for MSME vendor onboarding.
 */
export function scoreVendorCompliance(profile: VendorComplianceProfile): VendorComplianceScore {
  const normalizedGstin = profile.supplierGstin.trim().toUpperCase();
  if (!profile.gstinActive) {
    return {
      supplierGstin: normalizedGstin,
      legalName: profile.legalName.trim(),
      score: 0,
      tier: 'C_HOLD_ITC',
      recommendation: 'GSTIN cancelled or suspended; withhold ITC release until active verification.',
    };
  }

  const totalInv = Math.max(1, profile.totalInvoicesBilled);
  const filedRatio = Math.min(1, Math.max(0, profile.filedReturnsLast12) / 12);
  const onTimeRatio = Math.min(1, Math.max(0, profile.onTimeReturnsLast12) / 12);
  const mismatchRatio = Math.min(1, Math.max(0, profile.gstr2bMismatchCount) / totalInv);

  const rawScore = 50 * filedRatio + 30 * onTimeRatio + 20 * (1 - mismatchRatio);
  const score = Math.max(0, Math.min(100, Math.round(rawScore)));

  let tier: VendorRiskTier = 'C_HOLD_ITC';
  let recommendation = 'Multiple unfiled returns or high GSTR-2B mismatch; hold tax portion in escrow.';
  if (score >= 85) {
    tier = 'A_RELIABLE';
    recommendation = 'Consistent timely GSTR-1/3B filer; eligible for automatic ITC claim.';
  } else if (score >= 60) {
    tier = 'B_WATCH';
    recommendation = 'Minor filing delays observed; verify GSTR-2B reflection before releasing GST payout.';
  }

  return {
    supplierGstin: normalizedGstin,
    legalName: profile.legalName.trim(),
    score,
    tier,
    recommendation,
  };
}
