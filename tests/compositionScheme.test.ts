import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { assessCompositionScheme } from '../src/core/compositionScheme.ts';

describe('GST Section 10 Composition Scheme Assessor', () => {
  it('computes 1% flat turnover tax for eligible intra-state traders under INR 1.5 Cr', () => {
    const res = assessCompositionScheme({
      annualTurnoverInr: 4_000_000,
      makesInterStateSupplies: false,
      traderOrManufacturer: 'trader_manufacturer',
    });
    assert.equal(res.eligible, true);
    assert.equal(res.flatTaxPayableInr, 40_000);
  });

  it('disqualifies inter-state suppliers and turnover above INR 1.5 Cr', () => {
    assert.equal(
      assessCompositionScheme({
        annualTurnoverInr: 1_000_000,
        makesInterStateSupplies: true,
        traderOrManufacturer: 'trader_manufacturer',
      }).eligible,
      false,
    );
    assert.equal(
      assessCompositionScheme({
        annualTurnoverInr: 16_000_000,
        makesInterStateSupplies: false,
        traderOrManufacturer: 'trader_manufacturer',
      }).eligible,
      false,
    );
  });
});
