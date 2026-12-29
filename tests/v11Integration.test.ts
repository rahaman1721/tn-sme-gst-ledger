import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { validateGstin } from '../src/core/gstinValidator.ts';
import { computeGstInvoice } from '../src/core/gstCalculator.ts';
import { issueGstCreditNote } from '../src/core/creditNoteEngine.ts';
import { aggregateGstr3bReturn } from '../src/core/gstr3bSummary.ts';
import { checkEwayBillRequirement } from '../src/core/ewayBillCheck.ts';
import { buildNicEInvoiceJson } from '../src/core/eInvoiceBuilder.ts';
import { formatInrAmountInWords } from '../src/core/amountInWords.ts';

describe('Full v1.1 SME GST Compliance Pipeline Integration', () => {
  it('validates GSTINs, computes B2B tax, checks E-Way Bill, generates E-Invoice JSON & summarizes GSTR-3B', () => {
    const seller = validateGstin('33AABCU9603R1ZM');
    const buyer = validateGstin('33AAACH7409R1Z2');
    assert.ok(seller.valid && buyer.valid);

    const inv = computeGstInvoice({
      invoiceNumber: 'MDU/26-27/0200',
      sellerStateCode: seller.stateCode!,
      buyerStateCode: buyer.stateCode!,
      lines: [
        { id: '1', description: 'Switchgear', hsnCode: '853710', quantity: 100, unitPriceInr: 1000, gstRate: 18 },
      ],
    });

    const eway = checkEwayBillRequirement({
      consignmentValueInr: inv.grandTotalInr,
      sellerStateCode: '33',
      buyerStateCode: '33',
    });
    assert.equal(eway.required, true);

    const einv = buildNicEInvoiceJson({
      invoice: inv,
      sellerGstin: seller.normalized,
      buyerGstin: buyer.normalized,
      docDateDdmmyyyy: '29/12/2026',
    });
    assert.equal(einv.ValDtls.TotInvVal, 118_000);

    const credit = issueGstCreditNote({
      creditNoteNumber: 'CN/26-27/001',
      originalInvoice: inv,
      creditRatio: 0.1,
      reason: 'Volume rebate',
    });
    assert.equal(credit.totalCreditInr, 11_800);

    const gstr3b = aggregateGstr3bReturn([inv]);
    assert.equal(gstr3b.netCashLiabilityInr, 18_000);
    assert.match(formatInrAmountInWords(inv.grandTotalInr), /One Lakh Eighteen Thousand Only/);
  });
});
