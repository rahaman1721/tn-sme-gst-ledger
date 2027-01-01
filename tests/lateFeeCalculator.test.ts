import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { calculateGstLateFeeAndInterest } from '../src/core/lateFeeCalculator.ts';

describe('calculateGstLateFeeAndInterest', () => {
  it('returns zero penalty when daysLate is 0', () => {
    const res = calculateGstLateFeeAndInterest({
      returnType: 'GSTR-3B',
      daysLate: 0,
      isNilReturn: false,
      turnoverSlab: 'UP_TO_1_5_CR',
      netCashTaxDueInr: 50000,
    });
    assert.equal(res.totalPayablePenaltyInr, 0);
  });

  it('caps nil GSTR-3B return late fee at INR 500', () => {
    const res = calculateGstLateFeeAndInterest({
      returnType: 'GSTR-3B',
      daysLate: 40,
      isNilReturn: true,
      turnoverSlab: 'UP_TO_1_5_CR',
      netCashTaxDueInr: 0,
    });
    assert.equal(res.totalLateFeeInr, 500);
    assert.equal(res.cgstLateFeeInr, 250);
    assert.equal(res.sgstLateFeeInr, 250);
    assert.equal(res.interest18PctInr, 0);
  });

  it('computes daily INR 50 late fee and 18% p.a. simple interest for late GSTR-3B', () => {
    const res = calculateGstLateFeeAndInterest({
      returnType: 'GSTR-3B',
      daysLate: 10,
      isNilReturn: false,
      turnoverSlab: 'UP_TO_1_5_CR',
      netCashTaxDueInr: 36500,
    });
    assert.equal(res.totalLateFeeInr, 500);
    assert.equal(res.interest18PctInr, 180);
    assert.equal(res.totalPayablePenaltyInr, 680);
  });
});
