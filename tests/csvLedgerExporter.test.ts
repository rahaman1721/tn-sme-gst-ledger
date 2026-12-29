import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { computeGstInvoice } from '../src/core/gstCalculator.ts';
import { exportGstr1InvoiceCsv } from '../src/core/csvLedgerExporter.ts';

describe('OWASP-Safe GSTR-1 CSV Exporter', () => {
  it('neutralizes formula-injection prefixes while preserving invoice GST totals', () => {
    const inv = computeGstInvoice({
      invoiceNumber: '=HYPERLINK("evil")',
      sellerStateCode: '33',
      buyerStateCode: '33',
      lines: [{ id: '1', description: 'Cotton', hsnCode: '520811', quantity: 1, unitPriceInr: 1000, gstRate: 5 }],
    });

    const csv = exportGstr1InvoiceCsv([inv], { '=HYPERLINK("evil")': '33AAACH7409R1Z2' });
    assert.match(csv, /"'=HYPERLINK/);
    assert.match(csv, /1050\.00/);
  });
});
