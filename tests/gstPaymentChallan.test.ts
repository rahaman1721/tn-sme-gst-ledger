import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { buildPmt06Challan } from '../src/core/gstPaymentChallan.ts';

describe('buildPmt06Challan', () => {
  it('exhausts IGST credit across IGST, CGST, then SGST before cash challan', () => {
    const challan = buildPmt06Challan({
      outputTax: { igstInr: 2000, cgstInr: 3000, sgstInr: 3000 },
      eligibleItc: { igstInr: 5000, cgstInr: 1000, sgstInr: 1000 },
      interestInr: 120,
      lateFeeInr: 200,
    });
    assert.equal(challan.itcSetOff.igstUsedForIgst, 2000);
    assert.equal(challan.itcSetOff.igstUsedForCgst, 3000);
    assert.equal(challan.itcSetOff.cgstUsedForCgst, 0);
    assert.equal(challan.itcSetOff.sgstUsedForSgst, 1000);
    assert.equal(challan.cashRequired.sgstInr, 2000);
    assert.equal(challan.cashRequired.totalCashChallanInr, 2320);
    assert.equal(challan.remainingItc.cgstInr, 1000);
  });
});
