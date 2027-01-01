import React, { useMemo, useState } from 'react';
import { Calculator, ShieldAlert } from 'lucide-react';
import { evaluateItcEligibility } from '../core/itcEligibility.ts';
import { calculateGstLateFeeAndInterest } from '../core/lateFeeCalculator.ts';
import { buildPmt06Challan } from '../core/gstPaymentChallan.ts';
import { scoreVendorCompliance } from '../core/vendorComplianceScorer.ts';
import type { InvoiceCalculationResult } from '../core/types.ts';

export function ItcAndInterestPanel({
  invoice,
  buyerGstin,
}: {
  invoice: InvoiceCalculationResult;
  buyerGstin: string;
}) {
  const [daysLate, setDaysLate] = useState(0);
  const [inputItcCgst, setInputItcCgst] = useState(180);

  const itcCheck = useMemo(
    () =>
      evaluateItcEligibility({
        id: 'pur-sample',
        description: 'Packaging & Raw Materials (GSTR-2B Verified)',
        category: 'RAW_MATERIAL',
        taxPaidInr: inputItcCgst * 2,
        hasValidTaxInvoice: true,
        reflectedInGstr2b: true,
        usedForBusiness: true,
      }),
    [inputItcCgst],
  );

  const vendorScore = useMemo(
    () =>
      scoreVendorCompliance({
        supplierGstin: buyerGstin || '33AAACH7409R1Z2',
        legalName: 'Counterparty MSME',
        gstinActive: true,
        filedReturnsLast12: 12,
        onTimeReturnsLast12: 11,
        gstr2bMismatchCount: 0,
        totalInvoicesBilled: 12,
      }),
    [buyerGstin],
  );

  const challanPreview = useMemo(() => {
    const baseNetCash = Math.max(
      0,
      invoice.totalIgstInr + invoice.totalCgstInr + invoice.totalSgstInr - itcCheck.claimableItcInr,
    );
    const fee = calculateGstLateFeeAndInterest({
      returnType: 'GSTR-3B',
      daysLate,
      isNilReturn: baseNetCash === 0 && invoice.totalTaxableInr === 0,
      turnoverSlab: 'UP_TO_1_5_CR',
      netCashTaxDueInr: baseNetCash,
    });
    const challan = buildPmt06Challan({
      outputTax: {
        igstInr: invoice.totalIgstInr,
        cgstInr: invoice.totalCgstInr,
        sgstInr: invoice.totalSgstInr,
      },
      eligibleItc: {
        igstInr: 0,
        cgstInr: inputItcCgst,
        sgstInr: inputItcCgst,
      },
      interestInr: fee.interest18PctInr,
      lateFeeInr: fee.totalLateFeeInr,
    });
    return { fee, challan };
  }, [invoice, itcCheck.claimableItcInr, inputItcCgst, daysLate]);

  return (
    <div style={{ marginTop: 12, padding: 12, borderRadius: 8, border: '1px solid var(--border)', fontSize: 12.5 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
        <strong style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <Calculator size={14} /> PMT-06 Challan &amp; Section 17(5) ITC Estimator
        </strong>
        <span style={{ color: 'var(--teal)', fontWeight: 700 }}>
          Vendor Tier: {vendorScore.tier} ({vendorScore.score}/100)
        </span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
        <label style={{ fontSize: 11.5, color: 'var(--muted)' }}>
          Eligible CGST/SGST ITC Each (₹)
          <input
            className="input"
            type="number"
            min={0}
            value={inputItcCgst}
            onChange={(e) => setInputItcCgst(Math.max(0, Number(e.target.value) || 0))}
          />
        </label>
        <label style={{ fontSize: 11.5, color: 'var(--muted)' }}>
          GSTR-3B Overdue Days
          <input
            className="input"
            type="number"
            min={0}
            max={365}
            value={daysLate}
            onChange={(e) => setDaysLate(Math.max(0, Number(e.target.value) || 0))}
          />
        </label>
      </div>

      <div style={{ marginTop: 8, display: 'flex', flexWrap: 'wrap', gap: 12, color: 'var(--muted)' }}>
        <span>Claimable ITC ({itcCheck.sectionRef}): <strong>₹{itcCheck.claimableItcInr.toFixed(2)}</strong></span>
        <span>Late Fee + 18% Int: <strong>₹{challanPreview.fee.totalPayablePenaltyInr.toFixed(2)}</strong></span>
        <span style={{ color: 'var(--text)' }}>
          <ShieldAlert size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />
          PMT-06 Cash Challan: <strong>₹{challanPreview.challan.cashRequired.totalCashChallanInr.toFixed(2)}</strong>
        </span>
      </div>
    </div>
  );
}
