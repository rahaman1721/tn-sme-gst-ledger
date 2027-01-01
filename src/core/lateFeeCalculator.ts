export type ReturnFormType = 'GSTR-1' | 'GSTR-3B';
export type TurnoverSlab = 'UP_TO_1_5_CR' | '1_5_TO_5_CR' | 'ABOVE_5_CR';

export interface LateFeeInput {
  returnType: ReturnFormType;
  daysLate: number;
  isNilReturn: boolean;
  turnoverSlab: TurnoverSlab;
  netCashTaxDueInr: number;
}

export interface LateFeeResult {
  cgstLateFeeInr: number;
  sgstLateFeeInr: number;
  totalLateFeeInr: number;
  interest18PctInr: number;
  totalPayablePenaltyInr: number;
  capAppliedInr: number;
}

function resolveCapTotalInr(input: LateFeeInput): number {
  if (input.isNilReturn) return 500;
  switch (input.turnoverSlab) {
    case 'UP_TO_1_5_CR':
      return 2000;
    case '1_5_TO_5_CR':
      return 5000;
    case 'ABOVE_5_CR':
      return 10000;
  }
}

/**
 * Estimates GST return late fees and Section 50 simple interest (18% p.a. on net cash tax).
 * Nil returns attract INR 20/day (10 CGST + 10 SGST); non-nil attract INR 50/day (25 + 25),
 * subject to statutory turnover caps.
 */
export function calculateGstLateFeeAndInterest(input: LateFeeInput): LateFeeResult {
  const days = Math.max(0, Math.floor(input.daysLate));
  if (days === 0) {
    return {
      cgstLateFeeInr: 0,
      sgstLateFeeInr: 0,
      totalLateFeeInr: 0,
      interest18PctInr: 0,
      totalPayablePenaltyInr: 0,
      capAppliedInr: resolveCapTotalInr(input),
    };
  }

  const dailyRateTotal = input.isNilReturn ? 20 : 50;
  const capAppliedInr = resolveCapTotalInr(input);
  const totalLateFeeInr = Math.min(capAppliedInr, days * dailyRateTotal);
  const cgstLateFeeInr = Math.round((totalLateFeeInr / 2) * 100) / 100;
  const sgstLateFeeInr = Math.round((totalLateFeeInr - cgstLateFeeInr) * 100) / 100;

  const netCash = input.returnType === 'GSTR-3B' ? Math.max(0, input.netCashTaxDueInr) : 0;
  const interest18PctInr = Math.round(((netCash * 0.18 * days) / 365) * 100) / 100;

  return {
    cgstLateFeeInr,
    sgstLateFeeInr,
    totalLateFeeInr,
    interest18PctInr,
    totalPayablePenaltyInr: Math.round((totalLateFeeInr + interest18PctInr) * 100) / 100,
    capAppliedInr,
  };
}
