import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeGstRate, validateHsnAndRate } from '../src/core/hsnRateValidator.ts';

describe('HSN/SAC Length & GST Slab Validator', () => {
  it('accepts 4/6/8-digit HSNs and standard 0/5/12/18/28 GST slabs', () => {
    assert.equal(validateHsnAndRate('151311', 5).valid, true);
    assert.equal(validateHsnAndRate('9983', 18).valid, true);
    assert.equal(normalizeGstRate(28), 28);
  });

  it('rejects malformed HSN lengths and non-standard tax percentages', () => {
    assert.equal(validateHsnAndRate('12A', 5).valid, false);
    assert.equal(validateHsnAndRate('151311', 15).valid, false);
    assert.throws(() => normalizeGstRate(14), /Invalid GST rate slab/);
  });
});
