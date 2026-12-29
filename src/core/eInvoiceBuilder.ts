import { validateGstin } from './gstinValidator.ts';
import type { InvoiceCalculationResult } from './types.ts';

export interface NicEInvoicePayload {
  Version: '1.1';
  TranDtls: { TaxSch: 'GST'; SupTyp: 'B2B'; RegRev: 'N' };
  DocDtls: { Typ: 'INV'; No: string; Dt: string };
  SellerDtls: { Gstin: string; Stcd: string };
  BuyerDtls: { Gstin: string; Pos: string };
  ValDtls: {
    AssVal: number;
    CgstVal: number;
    SgstVal: number;
    IgstVal: number;
    TotInvVal: number;
  };
  ItemList: Array<{
    SlNo: string;
    PrdDesc: string;
    HsnCd: string;
    Qty: number;
    UnitPrice: number;
    AssAmt: number;
    GstRt: number;
    TotItemVal: number;
  }>;
}

export function buildNicEInvoiceJson(params: {
  invoice: InvoiceCalculationResult;
  sellerGstin: string;
  buyerGstin: string;
  docDateDdmmyyyy: string;
}): NicEInvoicePayload {
  const seller = validateGstin(params.sellerGstin);
  const buyer = validateGstin(params.buyerGstin);
  if (!seller.valid || !buyer.valid) {
    throw new Error('NIC B2B E-Invoice requires valid seller and buyer 15-character GSTINs.');
  }
  if (!/^\d{2}\/\d{2}\/\d{4}$/.test(params.docDateDdmmyyyy)) {
    throw new Error('Document date must follow DD/MM/YYYY format.');
  }

  return {
    Version: '1.1',
    TranDtls: { TaxSch: 'GST', SupTyp: 'B2B', RegRev: 'N' },
    DocDtls: { Typ: 'INV', No: params.invoice.invoiceNumber, Dt: params.docDateDdmmyyyy },
    SellerDtls: { Gstin: seller.normalized, Stcd: params.invoice.sellerStateCode },
    BuyerDtls: { Gstin: buyer.normalized, Pos: params.invoice.buyerStateCode },
    ValDtls: {
      AssVal: params.invoice.totalTaxableInr,
      CgstVal: params.invoice.totalCgstInr,
      SgstVal: params.invoice.totalSgstInr,
      IgstVal: params.invoice.totalIgstInr,
      TotInvVal: params.invoice.grandTotalInr,
    },
    ItemList: params.invoice.lines.map((l, idx) => ({
      SlNo: String(idx + 1),
      PrdDesc: l.description,
      HsnCd: l.hsnCode,
      Qty: l.quantity,
      UnitPrice: l.unitPriceInr,
      AssAmt: l.taxableValueInr,
      GstRt: l.gstRate,
      TotItemVal: l.lineTotalInr,
    })),
  };
}
