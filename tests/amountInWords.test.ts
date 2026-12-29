import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { formatInrAmountInWords } from '../src/core/amountInWords.ts';

describe('Indian Lakh/Crore INR Amount-in-Words', () => {
  it('formats Indian numbering system figures cleanly for tax invoice footers', () => {
    assert.equal(formatInrAmountInWords(125450), 'Rupees One Lakh Twenty Five Thousand Four Hundred Fifty Only');
    assert.equal(formatInrAmountInWords(1050.75), 'Rupees One Thousand Fifty and Seventy Five Paise Only');
  });
});
