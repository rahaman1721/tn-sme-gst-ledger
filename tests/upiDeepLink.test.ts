import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { buildUpiPaymentUri } from '../src/core/upiDeepLink.ts';

describe('NPCI UPI Deep Link Builder', () => {
  it('constructs valid upi://pay deep link with INR currency and 2-decimal amount', () => {
    const uri = buildUpiPaymentUri({
      payeeVpa: 'maduraishop@okicici',
      payeeName: 'Madurai SME',
      amountInr: 1050,
      transactionRef: 'MDU-26-27-0001',
      transactionNote: 'Invoice 1',
    });

    assert.ok(uri.startsWith('upi://pay?'));
    assert.match(uri, /pa=maduraishop%40okicici/);
    assert.match(uri, /am=1050\.00/);
    assert.match(uri, /cu=INR/);
  });

  it('rejects invalid VPA handles and out-of-range UPI amounts', () => {
    assert.throws(
      () =>
        buildUpiPaymentUri({
          payeeVpa: 'not-a-vpa',
          payeeName: 'Bad',
          amountInr: 100,
          transactionRef: 'REF1',
          transactionNote: 'Note',
        }),
      /Invalid UPI VPA/,
    );

    assert.throws(
      () =>
        buildUpiPaymentUri({
          payeeVpa: 'shop@okaxis',
          payeeName: 'Over',
          amountInr: 150_000,
          transactionRef: 'REF2',
          transactionNote: 'Note',
        }),
      /between INR 0\.01 and INR 100,000/,
    );
  });
});
