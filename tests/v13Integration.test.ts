import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { computeGstInvoice } from '../src/core/gstCalculator.ts';
import { summarizeItcRegister } from '../src/core/itcEligibility.ts';
import { calculateGstLateFeeAndInterest } from '../src/core/lateFeeCalculator.ts';
import { buildPmt06Challan } from '../src/core/gstPaymentChallan.ts';
import { scoreVendorCompliance } from '../src/core/vendorComplianceScorer.ts';

describe('v1.3 End-to-End ITC + Penalty + PMT-06 Challan Workflow', () => {
  it('computes net PMT-06 challan across output invoice, blocked ITC filter, and Section 50 interest', () => {
    const invoice = computeGstInvoice({
      invoiceNumber: 'MDU/26-27/099',
      sellerStateCode: '33',
      buyerStateCode: '33',
      lines: [
        { id: '1', description: 'Refined Coconut Oil', hsnCode: '151319', quantity: 100, unitPriceInr: 250, gstRate: 5 },
      ],
    });
    const itc = summarizeItcRegister([
      {
        id: 'p1',
        description: 'Corrugated cartons',
        category: 'RAW_MATERIAL',
        taxPaidInr: 500,
        hasValidTaxInvoice: true,
        reflectedInGstr2b: true,
        usedForBusiness: true,
      },
      {
        id: 'p2',
        description: 'Director catering dinner',
        category: 'FOOD_AND_CATERING',
        taxPaidInr: 450,
        hasValidTaxInvoice: true,
        reflectedInGstr2b: true,
        usedForBusiness: true,
      },
    ]);
    const vendor = scoreVendorCompliance({
      supplierGstin: '33AABCU9603R1ZM',
      legalName: 'Madurai Packaging Works',
      gstinActive: true,
      filedReturnsLast12: 12,
      onTimeReturnsLast12: 12,
      gstr2bMismatchCount: 0,
      totalInvoicesBilled: 15,
    });
    const fee = calculateGstLateFeeAndInterest({
      returnType: 'GSTR-3B',
      daysLate: 4,
      isNilReturn: false,
      turnoverSlab: 'UP_TO_1_5_CR',
      netCashTaxDueInr: Math.max(0, invoice.totalCgstInr + invoice.totalSgstInr - itc.eligibleItcInr),
    });
    const challan = buildPmt06Challan({
      outputTax: { igstInr: 0, cgstInr: invoice.totalCgstInr, sgstInr: invoice.totalSgstInr },
      eligibleItc: { igstInr: 0, cgstInr: itc.eligibleItcInr / 2, sgstInr: itc.eligibleItcInr / 2 },
      interestInr: fee.interest18PctInr,
      lateFeeInr: fee.totalLateFeeInr,
    });

    assert.equal(vendor.tier, 'A_RELIABLE');
    assert.equal(itc.eligibleItcInr, 500);
    assert.equal(itc.blockedItcInr, 450);
    assert.equal(fee.totalLateFeeInr, 200);
    assert.ok(challan.cashRequired.totalCashChallanInr > 950);
  });
});
