import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { evaluateReverseCharge } from '../src/core/reverseCharge.ts';

describe('GST Reverse Charge Mechanism (RCM)', () => {
  it('computes 5% recipient liability on GTA freight split into CGST/SGST for intra-state', () => {
    const rcm = evaluateReverseCharge({
      category: 'gta_freight',
      taxableValueInr: 10_000,
      gstRate: 5,
      isIntraState: true,
    });
    assert.equal(rcm.rcmApplicable, true);
    assert.equal(rcm.recipientCgstInr, 250);
    assert.equal(rcm.recipientSgstInr, 250);
    assert.equal(rcm.totalRecipientTaxInr, 500);
  });

  it('returns zero recipient liability for standard forward-charge supplies', () => {
    const std = evaluateReverseCharge({
      category: 'standard_forward_charge',
      taxableValueInr: 5000,
      gstRate: 18,
      isIntraState: false,
    });
    assert.equal(std.rcmApplicable, false);
    assert.equal(std.totalRecipientTaxInr, 0);
  });
});
