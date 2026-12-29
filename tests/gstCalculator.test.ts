import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { computeGstInvoice } from '../src/core/gstCalculator.ts';

describe('GST Intra-State & Inter-State Tax Engine', () => {
  it('splits GST equally into CGST and SGST for intra-state TN (33 -> 33) invoices', () => {
    const res = computeGstInvoice({
      invoiceNumber: 'MDU/26-27/0001',
      sellerStateCode: '33',
      buyerStateCode: '33',
      lines: [
        { id: '1', description: 'Oil', hsnCode: '151311', quantity: 2, unitPriceInr: 500, gstRate: 5 },
      ],
    });

    assert.equal(res.isIntraState, true);
    assert.equal(res.totalTaxableInr, 1000);
    assert.equal(res.totalCgstInr, 25);
    assert.equal(res.totalSgstInr, 25);
    assert.equal(res.totalIgstInr, 0);
    assert.equal(res.grandTotalInr, 1050);
  });

  it('applies IGST cleanly for inter-state (33 -> 29) invoices and rejects invalid quantity', () => {
    const res = computeGstInvoice({
      invoiceNumber: 'MDU/26-27/0002',
      sellerStateCode: '33',
      buyerStateCode: '29',
      lines: [
        { id: '1', description: 'Bolts', hsnCode: '731815', quantity: 1, unitPriceInr: 1000, gstRate: 18 },
      ],
    });

    assert.equal(res.isIntraState, false);
    assert.equal(res.totalCgstInr, 0);
    assert.equal(res.totalSgstInr, 0);
    assert.equal(res.totalIgstInr, 180);
    assert.equal(res.grandTotalInr, 1180);

    assert.throws(
      () =>
        computeGstInvoice({
          invoiceNumber: 'MDU/26-27/0003',
          sellerStateCode: '33',
          buyerStateCode: '33',
          lines: [{ id: '1', description: 'Bad', hsnCode: '151311', quantity: 0, unitPriceInr: 100, gstRate: 5 }],
        }),
      /Invalid quantity/,
    );
  });
});
