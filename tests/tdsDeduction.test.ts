import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { evaluateSection51Tds } from '../src/core/tdsDeduction.ts';

describe('Section 51 GST TDS Evaluator', () => {
  it('withholds 1% CGST + 1% SGST on intra-state government contracts above INR 2,50,000', () => {
    const res = evaluateSection51Tds({
      isGovtOrPsuBuyer: true,
      contractTaxableValueInr: 300_000,
      isIntraState: true,
    });
    assert.equal(res.tdsApplicable, true);
    assert.equal(res.tdsCgstInr, 3000);
    assert.equal(res.tdsSgstInr, 3000);
    assert.equal(res.totalTdsWithheldInr, 6000);
  });

  it('exempts contracts <= INR 2,50,000 and non-PSU private buyers', () => {
    assert.equal(
      evaluateSection51Tds({ isGovtOrPsuBuyer: true, contractTaxableValueInr: 250_000, isIntraState: true }).tdsApplicable,
      false,
    );
    assert.equal(
      evaluateSection51Tds({ isGovtOrPsuBuyer: false, contractTaxableValueInr: 500_000, isIntraState: false }).tdsApplicable,
      false,
    );
  });
});
