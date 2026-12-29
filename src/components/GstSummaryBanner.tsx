import React from 'react';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import { formatInrAmountInWords } from '../core/amountInWords.ts';
import { checkEwayBillRequirement } from '../core/ewayBillCheck.ts';
import { resolveGstStateName } from '../core/indianStates.ts';
import type { InvoiceCalculationResult } from '../core/types.ts';

export function GstSummaryBanner({ invoice }: { invoice: InvoiceCalculationResult }) {
  const eway = checkEwayBillRequirement({
    consignmentValueInr: invoice.grandTotalInr,
    sellerStateCode: invoice.sellerStateCode,
    buyerStateCode: invoice.buyerStateCode,
  });

  let supplyRoute = `${invoice.sellerStateCode} → ${invoice.buyerStateCode}`;
  try {
    supplyRoute = `${resolveGstStateName(invoice.sellerStateCode)} → ${resolveGstStateName(invoice.buyerStateCode)}`;
  } catch {
    // Keep numeric state codes if custom/unmapped
  }

  return (
    <div style={{ marginTop: 12, padding: 10, borderRadius: 8, background: '#f8fafc', border: '1px solid var(--border)', fontSize: 12.5 }}>
      <div>
        <strong>Supply Route:</strong> {supplyRoute}
      </div>
      <div style={{ marginTop: 4 }}>
        <strong>Amount in Words:</strong> {formatInrAmountInWords(invoice.grandTotalInr)}
      </div>
      <div
        style={{
          marginTop: 6,
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          color: eway.required ? 'var(--danger)' : 'var(--teal)',
          fontWeight: 700,
        }}
      >
        {eway.required ? <AlertTriangle size={14} /> : <CheckCircle2 size={14} />}
        <span>{eway.reason}</span>
      </div>
    </div>
  );
}
