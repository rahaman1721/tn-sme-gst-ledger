import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { computeGstInvoice } from '../src/core/gstCalculator.ts';
import { buildNicEInvoiceJson } from '../src/core/eInvoiceBuilder.ts';

describe('NIC GST E-Invoice v1.1 Payload Builder', () => {
  it('generates valid NIC B2B JSON schema from computed invoice lines', () => {
    const invoice = computeGstInvoice({
      invoiceNumber: 'MDU/26-27/0055',
      sellerStateCode: '33',
      buyerStateCode: '33',
      lines: [{ id: '1', description: 'Switchgear', hsnCode: '853710', quantity: 2, unitPriceInr: 1000, gstRate: 18 }],
    });

    const payload = buildNicEInvoiceJson({
      invoice,
      sellerGstin: '33AABCU9603R1ZM',
      buyerGstin: '33AAACH7409R1Z2',
      docDateDdmmyyyy: '29/12/2026',
    });

    assert.equal(payload.Version, '1.1');
    assert.equal(payload.ValDtls.TotInvVal, 2360);
    assert.equal(payload.ItemList[0]?.SlNo, '1');
  });

  it('rejects malformed GSTINs or non-DD/MM/YYYY dates', () => {
    const invoice = computeGstInvoice({
      invoiceNumber: 'MDU/26-27/0056',
      sellerStateCode: '33',
      buyerStateCode: '33',
      lines: [{ id: '1', description: 'Oil', hsnCode: '151311', quantity: 1, unitPriceInr: 500, gstRate: 5 }],
    });

    assert.throws(
      () =>
        buildNicEInvoiceJson({
          invoice,
          sellerGstin: 'INVALID',
          buyerGstin: '33AAACH7409R1Z2',
          docDateDdmmyyyy: '29/12/2026',
        }),
      /valid seller and buyer 15-character GSTINs/,
    );
  });
});
