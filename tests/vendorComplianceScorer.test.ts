import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { scoreVendorCompliance } from '../src/core/vendorComplianceScorer.ts';

describe('scoreVendorCompliance', () => {
  it('assigns Tier A_RELIABLE to 12/12 timely zero-mismatch GSTIN', () => {
    const res = scoreVendorCompliance({
      supplierGstin: '33aaach7409r1z2',
      legalName: 'Madurai Cold Press Co',
      gstinActive: true,
      filedReturnsLast12: 12,
      onTimeReturnsLast12: 12,
      gstr2bMismatchCount: 0,
      totalInvoicesBilled: 24,
    });
    assert.equal(res.supplierGstin, '33AAACH7409R1Z2');
    assert.equal(res.score, 100);
    assert.equal(res.tier, 'A_RELIABLE');
  });

  it('forces C_HOLD_ITC when supplier GSTIN is inactive', () => {
    const res = scoreVendorCompliance({
      supplierGstin: '33aabcu9603r1zm',
      legalName: 'Cancelled Traders',
      gstinActive: false,
      filedReturnsLast12: 10,
      onTimeReturnsLast12: 8,
      gstr2bMismatchCount: 0,
      totalInvoicesBilled: 10,
    });
    assert.equal(res.score, 0);
    assert.equal(res.tier, 'C_HOLD_ITC');
  });
});
