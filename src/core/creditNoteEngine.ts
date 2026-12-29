import type { InvoiceCalculationResult } from './types.ts';

export interface CreditNoteAdjustment {
  creditNoteNumber: string;
  againstInvoiceNumber: string;
  reason: string;
  reductionTaxableInr: number;
  reductionCgstInr: number;
  reductionSgstInr: number;
  reductionIgstInr: number;
  totalCreditInr: number;
  revisedInvoiceTotalInr: number;
}

const r2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

export function issueGstCreditNote(params: {
  creditNoteNumber: string;
  originalInvoice: InvoiceCalculationResult;
  creditRatio: number;
  reason: string;
}): CreditNoteAdjustment {
  if (!Number.isFinite(params.creditRatio) || params.creditRatio <= 0 || params.creditRatio > 1) {
    throw new Error('Credit ratio must be strictly between 0 and 1 (100% max).');
  }

  const inv = params.originalInvoice;
  const redTaxable = r2(inv.totalTaxableInr * params.creditRatio);
  const redCgst = r2(inv.totalCgstInr * params.creditRatio);
  const redSgst = r2(inv.totalSgstInr * params.creditRatio);
  const redIgst = r2(inv.totalIgstInr * params.creditRatio);
  const totalCredit = r2(redTaxable + redCgst + redSgst + redIgst);

  if (totalCredit > inv.grandTotalInr) {
    throw new Error('Credit note total cannot exceed original invoice grand total.');
  }

  return {
    creditNoteNumber: params.creditNoteNumber.trim(),
    againstInvoiceNumber: inv.invoiceNumber,
    reason: params.reason.trim() || 'Sales return / rate difference',
    reductionTaxableInr: redTaxable,
    reductionCgstInr: redCgst,
    reductionSgstInr: redSgst,
    reductionIgstInr: redIgst,
    totalCreditInr: totalCredit,
    revisedInvoiceTotalInr: Math.max(0, r2(inv.grandTotalInr - totalCredit)),
  };
}
