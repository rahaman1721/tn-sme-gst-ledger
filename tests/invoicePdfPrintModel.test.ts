import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { computeGstInvoice } from '../src/core/gstCalculator.ts';
import { buildTaxInvoicePrintModel } from '../src/core/invoicePdfPrintModel.ts';

describe('Tax Invoice HSN Summary Print View Model', () => {
  it('groups duplicate HSN+rate lines and emits Indian Rupee words cleanly', () => {
    const invoice = computeGstInvoice({
      invoiceNumber: 'MDU/26-27/0333',
      sellerStateCode: '33',
      buyerStateCode: '33',
      lines: [
        { id: '1', description: 'Oil A', hsnCode: '151311', quantity: 1, unitPriceInr: 1000, gstRate: 5 },
        { id: '2', description: 'Oil B', hsnCode: '151311', quantity: 1, unitPriceInr: 1000, gstRate: 5 },
      ],
    });

    const model = buildTaxInvoicePrintModel(invoice);
    assert.equal(model.hsnTaxSummary.length, 1);
    assert.equal(model.hsnTaxSummary[0]?.taxableValueInr, 2000);
    assert.equal(model.hsnTaxSummary[0]?.cgstInr, 50);
    assert.match(model.amountInWords, /Rupees Two Thousand One Hundred Only/);
  });
});
