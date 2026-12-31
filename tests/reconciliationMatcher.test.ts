import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { reconcileBooksWithGstr2b } from '../src/core/reconciliationMatcher.ts';

describe('GSTR-2B vs Purchase Register Reconciliation Engine', () => {
  it('classifies exact matches, Rs.1 rounding tolerances, mismatches, and missing entries', () => {
    const rows = reconcileBooksWithGstr2b(
      [
        { invoiceNo: 'INV-1', supplierGstin: '33AABCU9603R1ZM', totalInr: 1180 },
        { invoiceNo: 'INV-2', supplierGstin: '33AABCU9603R1ZM', totalInr: 2001 },
        { invoiceNo: 'INV-3', supplierGstin: '33AABCU9603R1ZM', totalInr: 5500 },
        { invoiceNo: 'INV-4', supplierGstin: '33AAACH7409R1Z2', totalInr: 900 },
      ],
      [
        { invoiceNo: 'INV-1', supplierGstin: '33AABCU9603R1ZM', totalInr: 1180 },
        { invoiceNo: 'INV-2', supplierGstin: '33AABCU9603R1ZM', totalInr: 2000 },
        { invoiceNo: 'INV-3', supplierGstin: '33AABCU9603R1ZM', totalInr: 5000 },
      ],
    );

    assert.equal(rows[0]?.status, 'EXACT_MATCH');
    assert.equal(rows[1]?.status, 'ROUNDED_TOLERANCE_MATCH');
    assert.equal(rows[2]?.status, 'AMOUNT_MISMATCH');
    assert.equal(rows[3]?.status, 'MISSING_IN_GSTR2B');
  });
});
