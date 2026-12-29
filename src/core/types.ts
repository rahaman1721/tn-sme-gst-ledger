export type GstRate = 0 | 5 | 12 | 18 | 28;

export interface HsnItemSpec {
  hsnCode: string;
  description: string;
  category: string;
  defaultGstRate: GstRate;
}

export interface InvoiceLineInput {
  id: string;
  description: string;
  hsnCode: string;
  quantity: number;
  unitPriceInr: number;
  gstRate: GstRate;
}

export interface ComputedTaxLine extends InvoiceLineInput {
  taxableValueInr: number;
  cgstInr: number;
  sgstInr: number;
  igstInr: number;
  lineTotalInr: number;
}

export interface InvoiceCalculationResult {
  invoiceNumber: string;
  sellerStateCode: string;
  buyerStateCode: string;
  isIntraState: boolean;
  totalTaxableInr: number;
  totalCgstInr: number;
  totalSgstInr: number;
  totalIgstInr: number;
  grandTotalInr: number;
  lines: ComputedTaxLine[];
}

export interface GstinValidationResult {
  valid: boolean;
  normalized: string;
  stateCode: string | null;
  isTamilNadu: boolean;
  reason: string;
}
