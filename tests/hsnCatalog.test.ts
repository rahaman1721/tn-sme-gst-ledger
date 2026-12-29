import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { findHsnByCode, searchHsnCatalog } from '../src/core/hsnCatalog.ts';

describe('SME HSN/SAC Catalog', () => {
  it('looks up HSN 151311 and searches textile/agro items accurately', () => {
    const oil = findHsnByCode('151311');
    assert.equal(oil?.defaultGstRate, 5);

    const hits = searchHsnCatalog('Sungudi');
    assert.equal(hits.length, 1);
    assert.equal(hits[0]?.hsnCode, '520811');
  });
});
