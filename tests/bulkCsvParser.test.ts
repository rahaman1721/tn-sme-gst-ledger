import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { parseBulkInvoiceCsv } from '../src/core/bulkCsvParser.ts';

describe('Bulk Invoice CSV Batch Parser', () => {
  it('parses valid rows with header and isolates invalid HSN or negative prices', () => {
    const csv = [
      'description,hsnCode,qty,unitPriceInr,gstRate',
      'Virgin Coconut Oil,151311,10,420,5',
      'Broken Item,INVALID,-2,100,18',
    ].join('\n');

    const res = parseBulkInvoiceCsv(csv);
    assert.equal(res.validLines.length, 1);
    assert.equal(res.validLines[0]?.hsnCode, '151311');
    assert.equal(res.rejectedRows.length, 1);
    assert.equal(res.rejectedRows[0]?.rowNumber, 2);
  });
});
