import { formatInrAmountInWords } from './amountInWords.ts';
import type { InvoiceCalculationResult } from './types.ts';

export interface HsnTaxSummaryBucket {
  hsnCode: string;
  gstRate: number;
  taxableValueInr: number;
  cgstInr: number;
  sgstInr: number;
  igstInr: number;
}

export interface TaxInvoicePrintModel {
  invoiceNumber: string;
  supplyMode: 'INTRA_STATE_CGST_SGST' | 'INTER_STATE_IGST';
  amountInWords: string;
  hsnTaxSummary: HsnTaxSummaryBucket[];
  grandTotalInr: number;
}

const r2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

export function buildTaxInvoicePrintModel(invoice: InvoiceCalculationResult): TaxInvoicePrintModel {
  const buckets = new Map<string, HsnTaxSummaryBucket>();
  for (const line of invoice.lines) {
    const key = `${line.hsnCode}:${line.gstRate}`;
    const prev = buckets.get(key) ?? {
      hsnCode: line.hsnCode,
      gstRate: line.gstRate,
      taxableValueInr: 0,
      cgstInr: 0,
      sgstInr: 0,
      igstInr: 0,
    };
    prev.taxableValueInr = r2(prev.taxableValueInr + line.taxableValueInr);
    prev.cgstInr = r2(prev.cgstInr + line.cgstInr);
    prev.sgstInr = r2(prev.sgstInr + line.sgstInr);
    prev.igstInr = r2(prev.igstInr + line.igstInr);
    buckets.set(key, prev);
  }

  return {
    invoiceNumber: invoice.invoiceNumber,
    supplyMode: invoice.isIntraState ? 'INTRA_STATE_CGST_SGST' : 'INTER_STATE_IGST',
    amountInWords: formatInrAmountInWords(invoice.grandTotalInr),
    hsnTaxSummary: Array.from(buckets.values()),
    grandTotalInr: invoice.grandTotalInr,
  };
}
