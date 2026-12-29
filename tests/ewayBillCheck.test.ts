import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { checkEwayBillRequirement } from '../src/core/ewayBillCheck.ts';

describe('Tamil Nadu & Inter-State E-Way Bill Evaluator', () => {
  it('applies INR 1,00,000 intra-state threshold inside Tamil Nadu vs INR 50,000 inter-state', () => {
    const tn = checkEwayBillRequirement({
      consignmentValueInr: 75_000,
      sellerStateCode: '33',
      buyerStateCode: '33',
    });
    assert.equal(tn.thresholdInr, 100_000);
    assert.equal(tn.required, false);

    const inter = checkEwayBillRequirement({
      consignmentValueInr: 75_000,
      sellerStateCode: '33',
      buyerStateCode: '29',
    });
    assert.equal(inter.thresholdInr, 50_000);
    assert.equal(inter.required, true);
  });

  it('exempts Rule 138(14) wholly exempt agro shipments cleanly', () => {
    const res = checkEwayBillRequirement({
      consignmentValueInr: 250_000,
      sellerStateCode: '33',
      buyerStateCode: '29',
      allExemptGoods: true,
    });
    assert.equal(res.required, false);
  });
});
