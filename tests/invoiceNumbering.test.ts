import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { formatIndianFinancialYear, generateSequentialInvoiceNumber } from '../src/core/invoiceNumbering.ts';

describe('Indian Financial Year Invoice Numbering', () => {
  it('formats April–March financial year boundaries cleanly', () => {
    assert.equal(formatIndianFinancialYear(new Date('2026-12-29T00:00:00Z')), '26-27');
    assert.equal(formatIndianFinancialYear(new Date('2026-02-15T00:00:00Z')), '25-26');
    assert.equal(generateSequentialInvoiceNumber(7, 'mdu', new Date('2026-12-29T00:00:00Z')), 'MDU/26-27/0007');
  });
});
