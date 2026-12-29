import type { InvoiceCalculationResult } from './types.ts';
import type { ReverseChargeResult } from './reverseCharge.ts';

export interface Gstr3bReturnSummary {
  invoiceCount: number;
  table31aOutwardTaxableInr: number;
  table31cZeroRatedInr: number;
  table31dInwardRcmTaxableInr: number;
  totalOutputCgstInr: number;
  totalOutputSgstInr: number;
  totalOutputIgstInr: number;
  totalRcmPayableInr: number;
  netCashLiabilityInr: number;
}

const r2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

export function aggregateGstr3bReturn(
  outwardInvoices: InvoiceCalculationResult[],
  inwardRcmEntries: ReverseChargeResult[] = [],
): Gstr3bReturnSummary {
  let taxable = 0;
  let zeroRated = 0;
  let cgst = 0;
  let sgst = 0;
  let igst = 0;

  for (const inv of outwardInvoices) {
    for (const line of inv.lines) {
      if (line.gstRate === 0) zeroRated = r2(zeroRated + line.taxableValueInr);
      else taxable = r2(taxable + line.taxableValueInr);
    }
    cgst = r2(cgst + inv.totalCgstInr);
    sgst = r2(sgst + inv.totalSgstInr);
    igst = r2(igst + inv.totalIgstInr);
  }

  let rcmTaxable = 0;
  let rcmTax = 0;
  for (const entry of inwardRcmEntries) {
    if (!entry.rcmApplicable) continue;
    rcmTaxable = r2(rcmTaxable + entry.taxableValueInr);
    rcmTax = r2(rcmTax + entry.totalRecipientTaxInr);
  }

  return {
    invoiceCount: outwardInvoices.length,
    table31aOutwardTaxableInr: taxable,
    table31cZeroRatedInr: zeroRated,
    table31dInwardRcmTaxableInr: rcmTaxable,
    totalOutputCgstInr: cgst,
    totalOutputSgstInr: sgst,
    totalOutputIgstInr: igst,
    totalRcmPayableInr: rcmTax,
    netCashLiabilityInr: r2(cgst + sgst + igst + rcmTax),
  };
}
