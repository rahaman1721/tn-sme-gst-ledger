export interface EwayBillRequirement {
  required: boolean;
  thresholdInr: number;
  consignmentValueInr: number;
  reason: string;
}

/**
 * Checks E-Way Bill requirement: INR 1,00,000 inside Tamil Nadu (intra-state) vs INR 50,000 inter-state.
 */
export function checkEwayBillRequirement(params: {
  consignmentValueInr: number;
  sellerStateCode: string;
  buyerStateCode: string;
  allExemptGoods?: boolean;
}): EwayBillRequirement {
  if (!Number.isFinite(params.consignmentValueInr) || params.consignmentValueInr < 0) {
    throw new Error('Consignment value must be non-negative.');
  }

  const isTnIntra = params.sellerStateCode.trim() === '33' && params.buyerStateCode.trim() === '33';
  const thresholdInr = isTnIntra ? 100_000 : 50_000;

  if (params.allExemptGoods) {
    return {
      required: false,
      thresholdInr,
      consignmentValueInr: params.consignmentValueInr,
      reason: 'Fully exempt goods do not require an E-Way Bill under Rule 138(14).',
    };
  }

  const required = params.consignmentValueInr > thresholdInr;
  return {
    required,
    thresholdInr,
    consignmentValueInr: params.consignmentValueInr,
    reason: required
      ? `E-Way Bill mandatory: consignment exceeds INR ${thresholdInr.toLocaleString('en-IN')} threshold.`
      : `Below INR ${thresholdInr.toLocaleString('en-IN')} E-Way Bill threshold.`,
  };
}
