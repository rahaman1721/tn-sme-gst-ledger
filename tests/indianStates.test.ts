import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { isSouthIndianState, resolveGstStateName } from '../src/core/indianStates.ts';

describe('Indian GST State Registry', () => {
  it('resolves Tamil Nadu (33) and southern peer state codes accurately', () => {
    assert.equal(resolveGstStateName('33'), 'Tamil Nadu');
    assert.equal(resolveGstStateName('29'), 'Karnataka');
    assert.equal(isSouthIndianState('33'), true);
    assert.equal(isSouthIndianState('27'), false);
  });

  it('throws on retired or invalid state code 99', () => {
    assert.throws(() => resolveGstStateName('99'), /Unknown Indian GST state code/);
  });
});
