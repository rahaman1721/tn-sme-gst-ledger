import type { GstRate } from './types.ts';

export type RcmCategory = 'gta_freight' | 'legal_advocate' | 'security_service' | 'standard_forward_charge';

export interface ReverseChargeResult {
  rcmApplicable: boolean;
  category: RcmCategory;
  taxableValueInr: number;
  recipientCgstInr: number;
  recipientSgstInr: number;
  recipientIgstInr: number;
  totalRecipientTaxInr: number;
}

export function evaluateReverseCharge(params: {
  category: RcmCategory;
  taxableValueInr: number;
  gstRate: GstRate;
  isIntraState: boolean;
}): ReverseChargeResult {
  if (!Number.isFinite(params.taxableValueInr) || params.taxableValueInr < 0) {
    throw new Error('Taxable value must be a non-negative finite number.');
  }

  const rcmApplicable = params.category !== 'standard_forward_charge';
  if (!rcmApplicable) {
    return {
      rcmApplicable: false,
      category: params.category,
      taxableValueInr: params.taxableValueInr,
      recipientCgstInr: 0,
      recipientSgstInr: 0,
      recipientIgstInr: 0,
      totalRecipientTaxInr: 0,
    };
  }

  const tax = Math.round(((params.taxableValueInr * params.gstRate) / 100 + Number.EPSILON) * 100) / 100;
  const cgst = params.isIntraState ? Math.round((tax / 2 + Number.EPSILON) * 100) / 100 : 0;
  const sgst = params.isIntraState ? Math.round((tax - cgst + Number.EPSILON) * 100) / 100 : 0;

  return {
    rcmApplicable: true,
    category: params.category,
    taxableValueInr: params.taxableValueInr,
    recipientCgstInr: cgst,
    recipientSgstInr: sgst,
    recipientIgstInr: params.isIntraState ? 0 : tax,
    totalRecipientTaxInr: tax,
  };
}
