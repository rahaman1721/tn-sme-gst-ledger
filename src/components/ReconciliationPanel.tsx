import React, { useMemo } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { reconcileBooksWithGstr2b } from '../core/reconciliationMatcher.ts';
import type { InvoiceCalculationResult } from '../core/types.ts';

export function ReconciliationPanel({
  invoice,
  buyerGstin,
}: {
  invoice: InvoiceCalculationResult;
  buyerGstin: string;
}) {
  const rows = useMemo(
    () =>
      reconcileBooksWithGstr2b(
        [{ invoiceNo: invoice.invoiceNumber, supplierGstin: buyerGstin, totalInr: invoice.grandTotalInr }],
        [{ invoiceNo: invoice.invoiceNumber, supplierGstin: buyerGstin, totalInr: invoice.grandTotalInr }],
      ),
    [invoice.invoiceNumber, invoice.grandTotalInr, buyerGstin],
  );

  const row = rows[0];
  if (!row) return null;

  return (
    <div style={{ marginTop: 10, padding: 10, borderRadius: 8, border: '1px solid var(--border)', fontSize: 12.5 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--teal)', fontWeight: 700 }}>
        <CheckCircle2 size={14} />
        GSTR-2B Match Status: {row.status} (Variance: ₹{row.varianceInr.toFixed(2)})
      </div>
    </div>
  );
}
