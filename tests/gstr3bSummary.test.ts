import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { computeGstInvoice } from '../src/core/gstCalculator.ts';
import { evaluateReverseCharge } from '../src/core/reverseCharge.ts';
import { aggregateGstr3bReturn } from '../src/core/gstr3bSummary.ts';

describe('GSTR-3B Monthly Tax Aggregator', () => {
  it('separates Table 3.1(a) taxable vs 3.1(c) 0% exempt lines and merges 3.1(d) RCM liability', () => {
    const inv = computeGstInvoice({
      invoiceNumber: 'MDU/26-27/0101',
      sellerStateCode: '33',
      buyerStateCode: '33',
      lines: [
        { id: '1', description: 'Dehusked Coconut', hsnCode: '080119', quantity: 10, unitPriceInr: 100, gstRate: 0 },
        { id: '2', description: 'Virgin Coconut Oil', hsnCode: '151311', quantity: 2, unitPriceInr: 500, gstRate: 5 },
      ],
    });
    const rcm = evaluateReverseCharge({
      category: 'gta_freight',
      taxableValueInr: 2000,
      gstRate: 5,
      isIntraState: true,
    });

    const summary = aggregateGstr3bReturn([inv], [rcm]);
    assert.equal(summary.table31cZeroRatedInr, 1000);
    assert.equal(summary.table31aOutwardTaxableInr, 1000);
    assert.equal(summary.totalOutputCgstInr, 25);
    assert.equal(summary.totalOutputSgstInr, 25);
    assert.equal(summary.totalRcmPayableInr, 100);
    assert.equal(summary.netCashLiabilityInr, 150);
  });
});
