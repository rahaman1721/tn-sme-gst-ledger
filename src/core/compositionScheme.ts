export interface CompositionAssessment {
  eligible: boolean;
  turnoverInr: number;
  compositionTaxPercent: number;
  flatTaxPayableInr: number;
  reason: string;
}

const COMPOSITION_LIMIT_INR = 15_000_000;

export function assessCompositionScheme(params: {
  annualTurnoverInr: number;
  makesInterStateSupplies: boolean;
  traderOrManufacturer: 'trader_manufacturer' | 'restaurant';
}): CompositionAssessment {
  if (!Number.isFinite(params.annualTurnoverInr) || params.annualTurnoverInr < 0) {
    throw new Error('Annual turnover must be a non-negative finite number.');
  }

  if (params.makesInterStateSupplies) {
    return {
      eligible: false,
      turnoverInr: params.annualTurnoverInr,
      compositionTaxPercent: 0,
      flatTaxPayableInr: 0,
      reason: 'Inter-state outward suppliers are ineligible for GST Composition Scheme.',
    };
  }

  if (params.annualTurnoverInr > COMPOSITION_LIMIT_INR) {
    return {
      eligible: false,
      turnoverInr: params.annualTurnoverInr,
      compositionTaxPercent: 0,
      flatTaxPayableInr: 0,
      reason: 'Annual aggregate turnover exceeds INR 1.5 Crore Composition threshold.',
    };
  }

  const rate = params.traderOrManufacturer === 'restaurant' ? 5 : 1;
  const flatTax = Math.round(((params.annualTurnoverInr * rate) / 100 + Number.EPSILON) * 100) / 100;

  return {
    eligible: true,
    turnoverInr: params.annualTurnoverInr,
    compositionTaxPercent: rate,
    flatTaxPayableInr: flatTax,
    reason: `Eligible under Section 10 (${rate}% flat Composition rate, no ITC).`,
  };
}
