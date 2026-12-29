const VPA_PATTERN = /^[a-zA-Z0-9.\-_]{2,64}@[a-zA-Z0-9]{2,32}$/;

export interface UpiPaymentUriInput {
  payeeVpa: string;
  payeeName: string;
  amountInr: number;
  transactionRef: string;
  transactionNote: string;
}

/**
 * Generates an NPCI-compliant upi://pay deep link with strict VPA and INR validation.
 */
export function buildUpiPaymentUri(input: UpiPaymentUriInput): string {
  const vpa = input.payeeVpa.trim();
  if (!VPA_PATTERN.test(vpa)) {
    throw new Error(`Invalid UPI VPA format: "${input.payeeVpa}".`);
  }
  if (!Number.isFinite(input.amountInr) || input.amountInr <= 0 || input.amountInr > 100_000) {
    throw new Error('UPI invoice amount must be between INR 0.01 and INR 100,000.');
  }

  const params = new URLSearchParams({
    pa: vpa,
    pn: input.payeeName.trim().slice(0, 60) || 'TN SME Merchant',
    tr: input.transactionRef.trim().replace(/[^a-zA-Z0-9\-_]/g, '').slice(0, 35),
    tn: input.transactionNote.trim().slice(0, 80),
    am: input.amountInr.toFixed(2),
    cu: 'INR',
  });

  return `upi://pay?${params.toString()}`;
}
