import type { ComputedTaxLine, InvoiceCalculationResult, InvoiceLineInput } from './types.ts';

function roundInr(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function computeGstInvoice(params: {
  invoiceNumber: string;
  sellerStateCode: string;
  buyerStateCode: string;
  lines: InvoiceLineInput[];
}): InvoiceCalculationResult {
  if (params.lines.length === 0) {
    throw new Error('Invoice must contain at least one line item.');
  }

  const sellerStateCode = params.sellerStateCode.trim();
  const buyerStateCode = params.buyerStateCode.trim();
  const isIntraState = sellerStateCode === buyerStateCode;

  let totalTaxable = 0;
  let totalCgst = 0;
  let totalSgst = 0;
  let totalIgst = 0;

  const computedLines: ComputedTaxLine[] = params.lines.map((line) => {
    if (!Number.isFinite(line.quantity) || line.quantity <= 0) {
      throw new Error(`Invalid quantity for line "${line.description}".`);
    }
    if (!Number.isFinite(line.unitPriceInr) || line.unitPriceInr < 0) {
      throw new Error(`Invalid unit price for line "${line.description}".`);
    }

    const taxableValueInr = roundInr(line.quantity * line.unitPriceInr);
    const fullTax = roundInr((taxableValueInr * line.gstRate) / 100);
    const cgstInr = isIntraState ? roundInr(fullTax / 2) : 0;
    const sgstInr = isIntraState ? roundInr(fullTax - cgstInr) : 0;
    const igstInr = isIntraState ? 0 : fullTax;
    const lineTotalInr = roundInr(taxableValueInr + cgstInr + sgstInr + igstInr);

    totalTaxable = roundInr(totalTaxable + taxableValueInr);
    totalCgst = roundInr(totalCgst + cgstInr);
    totalSgst = roundInr(totalSgst + sgstInr);
    totalIgst = roundInr(totalIgst + igstInr);

    return {
      ...line,
      taxableValueInr,
      cgstInr,
      sgstInr,
      igstInr,
      lineTotalInr,
    };
  });

  const grandTotalInr = roundInr(totalTaxable + totalCgst + totalSgst + totalIgst);

  return {
    invoiceNumber: params.invoiceNumber.trim(),
    sellerStateCode,
    buyerStateCode,
    isIntraState,
    totalTaxableInr: totalTaxable,
    totalCgstInr: totalCgst,
    totalSgstInr: totalSgst,
    totalIgstInr: totalIgst,
    grandTotalInr,
    lines: computedLines,
  };
}
