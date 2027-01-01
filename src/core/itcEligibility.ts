export type PurchaseExpenseCategory =
  | 'RAW_MATERIAL'
  | 'PLANT_AND_MACHINERY'
  | 'IT_SAAS_SERVICES'
  | 'GOODS_TRANSPORT'
  | 'MOTOR_VEHICLE_PASSENGER'
  | 'FOOD_AND_CATERING'
  | 'CLUB_HEALTH_FITNESS'
  | 'IMMOVABLE_CONSTRUCTION'
  | 'PERSONAL_USE';

export interface ItcClaimInput {
  id: string;
  description: string;
  category: PurchaseExpenseCategory;
  taxPaidInr: number;
  hasValidTaxInvoice: boolean;
  reflectedInGstr2b: boolean;
  usedForBusiness: boolean;
  /** Applicable for passenger vehicles >= 14 seating or driving-school/resale exception */
  exemptTransportPurpose?: boolean;
}

export interface ItcEligibilityVerdict {
  id: string;
  eligible: boolean;
  claimableItcInr: number;
  blockedItcInr: number;
  sectionRef: string;
  reason: string;
}

const SECTION_17_5_BLOCKED: Record<string, string> = {
  FOOD_AND_CATERING: 'Section 17(5)(b)(i) blocks ITC on food, beverages, and outdoor catering unless mandatory under law.',
  CLUB_HEALTH_FITNESS: 'Section 17(5)(b)(ii) blocks ITC on club membership, health, and fitness centre services.',
  IMMOVABLE_CONSTRUCTION: 'Section 17(5)(d) blocks ITC on goods/services used for construction of immovable property on own account.',
  PERSONAL_USE: 'Section 17(5)(g) blocks ITC on goods or services used for personal consumption.',
};

/** Evaluates ITC admissibility under CGST Sections 16(2) and 17(5) blocked credits. */
export function evaluateItcEligibility(input: ItcClaimInput): ItcEligibilityVerdict {
  const tax = Math.max(0, Math.round(input.taxPaidInr * 100) / 100);

  if (!input.usedForBusiness) {
    return {
      id: input.id,
      eligible: false,
      claimableItcInr: 0,
      blockedItcInr: tax,
      sectionRef: 'Section 17(1)',
      reason: 'Purchase not used exclusively for taxable business purposes.',
    };
  }

  if (!input.hasValidTaxInvoice) {
    return {
      id: input.id,
      eligible: false,
      claimableItcInr: 0,
      blockedItcInr: tax,
      sectionRef: 'Section 16(2)(a)',
      reason: 'Missing valid GST tax invoice or debit note.',
    };
  }

  if (!input.reflectedInGstr2b) {
    return {
      id: input.id,
      eligible: false,
      claimableItcInr: 0,
      blockedItcInr: tax,
      sectionRef: 'Section 16(2)(aa)',
      reason: 'Supplier invoice missing from auto-drafted GSTR-2B statement.',
    };
  }

  if (input.category === 'MOTOR_VEHICLE_PASSENGER' && !input.exemptTransportPurpose) {
    return {
      id: input.id,
      eligible: false,
      claimableItcInr: 0,
      blockedItcInr: tax,
      sectionRef: 'Section 17(5)(a)',
      reason: 'Passenger motor vehicle (<= 13 seats) without taxable transport/training exception.',
    };
  }

  const blockedReason = SECTION_17_5_BLOCKED[input.category];
  if (blockedReason !== undefined) {
    return {
      id: input.id,
      eligible: false,
      claimableItcInr: 0,
      blockedItcInr: tax,
      sectionRef: 'Section 17(5)',
      reason: blockedReason,
    };
  }

  return {
    id: input.id,
    eligible: true,
    claimableItcInr: tax,
    blockedItcInr: 0,
    sectionRef: 'Section 16(1)',
    reason: 'Eligible business input tax credit verified against GSTR-2B.',
  };
}

export function summarizeItcRegister(items: ItcClaimInput[]): {
  totalTaxPaidInr: number;
  eligibleItcInr: number;
  blockedItcInr: number;
  verdicts: ItcEligibilityVerdict[];
} {
  const verdicts = items.map(evaluateItcEligibility);
  const eligibleItcInr = verdicts.reduce((s, v) => s + v.claimableItcInr, 0);
  const blockedItcInr = verdicts.reduce((s, v) => s + v.blockedItcInr, 0);
  return {
    totalTaxPaidInr: Math.round((eligibleItcInr + blockedItcInr) * 100) / 100,
    eligibleItcInr: Math.round(eligibleItcInr * 100) / 100,
    blockedItcInr: Math.round(blockedItcInr * 100) / 100,
    verdicts,
  };
}
