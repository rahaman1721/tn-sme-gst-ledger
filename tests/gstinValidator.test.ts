import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { validateGstin } from '../src/core/gstinValidator.ts';

describe('Indian GSTIN Validator', () => {
  it('accepts valid Tamil Nadu (33) and Karnataka (29) GSTIN formats', () => {
    const tn = validateGstin('33aabcu9603r1zm');
    assert.equal(tn.valid, true);
    assert.equal(tn.stateCode, '33');
    assert.equal(tn.isTamilNadu, true);

    const ka = validateGstin('29AABCU9603R1ZM');
    assert.equal(ka.valid, true);
    assert.equal(ka.isTamilNadu, false);
  });

  it('rejects malformed GSTIN strings and unsupported state code 00', () => {
    assert.equal(validateGstin('00AABCU9603R1ZM').valid, false);
    assert.equal(validateGstin('INVALID123').valid, false);
  });
});
