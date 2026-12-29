import type { InvoiceCalculationResult } from './types.ts';

function sanitizeCsvCell(raw: string | number): string {
  const str = String(raw);
  const formulaSafe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  if (/[",\r\n]/.test(formulaSafe)) {
    return `"${formulaSafe.replace(/"/g, '""')}"`;
  }
  return formulaSafe;
}

export function exportGstr1InvoiceCsv(
  invoices: InvoiceCalculationResult[],
  buyerGstinByInvoice: Record<string, string> = {},
): string {
  const headers = [
    'InvoiceNo',
    'BuyerGSTIN',
    'SellerState',
    'BuyerState',
    'SupplyType',
    'TaxableINR',
    'CGST_INR',
    'SGST_INR',
    'IGST_INR',
    'GrandTotalINR',
  ];

  const rows = invoices.map((inv) => [
    sanitizeCsvCell(inv.invoiceNumber),
    sanitizeCsvCell(buyerGstinByInvoice[inv.invoiceNumber] ?? 'URP'),
    sanitizeCsvCell(inv.sellerStateCode),
    sanitizeCsvCell(inv.buyerStateCode),
    sanitizeCsvCell(inv.isIntraState ? 'INTRA_STATE' : 'INTER_STATE'),
    sanitizeCsvCell(inv.totalTaxableInr.toFixed(2)),
    sanitizeCsvCell(inv.totalCgstInr.toFixed(2)),
    sanitizeCsvCell(inv.totalSgstInr.toFixed(2)),
    sanitizeCsvCell(inv.totalIgstInr.toFixed(2)),
    sanitizeCsvCell(inv.grandTotalInr.toFixed(2)),
  ]);

  return [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
}
