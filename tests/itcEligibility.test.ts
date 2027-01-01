import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { evaluateItcEligibility, summarizeItcRegister } from '../src/core/itcEligibility.ts';

describe('evaluateItcEligibility', () => {
  it('allows valid business raw material reflected in GSTR-2B', () => {
    const res = evaluateItcEligibility({
      id: 'pur-1',
      description: 'Virgin coconut kernels & packaging pouches',
      category: 'RAW_MATERIAL',
      taxPaidInr: 4500,
      hasValidTaxInvoice: true,
      reflectedInGstr2b: true,
      usedForBusiness: true,
    });
    assert.equal(res.eligible, true);
    assert.equal(res.claimableItcInr, 4500);
    assert.equal(res.blockedItcInr, 0);
  });

  it('blocks Section 17(5) food/catering & non-exempt passenger vehicles', () => {
    const food = evaluateItcEligibility({
      id: 'pur-2',
      description: 'Staff lunch catering',
      category: 'FOOD_AND_CATERING',
      taxPaidInr: 1800,
      hasValidTaxInvoice: true,
      reflectedInGstr2b: true,
      usedForBusiness: true,
    });
    const car = evaluateItcEligibility({
      id: 'pur-3',
      description: 'Executive sedan',
      category: 'MOTOR_VEHICLE_PASSENGER',
      taxPaidInr: 250000,
      hasValidTaxInvoice: true,
      reflectedInGstr2b: true,
      usedForBusiness: true,
    });
    assert.equal(food.eligible, false);
    assert.equal(food.sectionRef, 'Section 17(5)');
    assert.equal(car.eligible, false);
    assert.equal(car.sectionRef, 'Section 17(5)(a)');
  });

  it('summarizes mixed purchase register accurately', () => {
    const summary = summarizeItcRegister([
      {
        id: '1',
        description: 'Cloud accounting SaaS',
        category: 'IT_SAAS_SERVICES',
        taxPaidInr: 1800,
        hasValidTaxInvoice: true,
        reflectedInGstr2b: true,
        usedForBusiness: true,
      },
      {
        id: '2',
        description: 'Missing GSTR-2B supplier',
        category: 'RAW_MATERIAL',
        taxPaidInr: 1200,
        hasValidTaxInvoice: true,
        reflectedInGstr2b: false,
        usedForBusiness: true,
      },
    ]);
    assert.equal(summary.eligibleItcInr, 1800);
    assert.equal(summary.blockedItcInr, 1200);
    assert.equal(summary.totalTaxPaidInr, 3000);
  });
});
