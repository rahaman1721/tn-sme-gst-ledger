import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { computeGstInvoice } from '../src/core/gstCalculator.ts';
import { issueGstCreditNote } from '../src/core/creditNoteEngine.ts';

describe('GST Credit Note Adjustment Engine', () => {
  it('computes 50% partial credit note tax reductions cleanly', () => {
    const inv = computeGstInvoice({
      invoiceNumber: 'MDU/26-27/0088',
      sellerStateCode: '33',
      buyerStateCode: '33',
      lines: [{ id: '1', description: 'Bolts', hsnCode: '731815', quantity: 2, unitPriceInr: 1000, gstRate: 18 }],
    });

    const cn = issueGstCreditNote({
      creditNoteNumber: 'CN/26-27/0009',
      originalInvoice: inv,
      creditRatio: 0.5,
      reason: '1 box damaged in transit',
    });

    assert.equal(cn.reductionCgstInr, 90);
    assert.equal(cn.totalCreditInr, 1180);
    assert.equal(cn.revisedInvoiceTotalInr, 1180);
  });

  it('rejects ratios outside (0, 1]', () => {
    const inv = computeGstInvoice({
      invoiceNumber: 'MDU/26-27/0089',
      sellerStateCode: '33',
      buyerStateCode: '33',
      lines: [{ id: '1', description: 'Oil', hsnCode: '151311', quantity: 1, unitPriceInr: 1000, gstRate: 5 }],
    });

    assert.throws(
      () => issueGstCreditNote({ creditNoteNumber: 'CN-X', originalInvoice: inv, creditRatio: 1.2, reason: 'Err' }),
      /strictly between 0 and 1/,
    );
  });
});
