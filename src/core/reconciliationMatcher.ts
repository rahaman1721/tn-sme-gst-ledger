export interface PurchaseEntry {
  invoiceNo: string;
  supplierGstin: string;
  totalInr: number;
}

export type ReconStatus = 'EXACT_MATCH' | 'ROUNDED_TOLERANCE_MATCH' | 'AMOUNT_MISMATCH' | 'MISSING_IN_GSTR2B';

export interface ReconciliationRow {
  invoiceNo: string;
  supplierGstin: string;
  booksTotalInr: number;
  gstr2bTotalInr: number | null;
  varianceInr: number;
  status: ReconStatus;
}

const r2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

export function reconcileBooksWithGstr2b(
  books: PurchaseEntry[],
  gstr2b: PurchaseEntry[],
  toleranceInr = 2,
): ReconciliationRow[] {
  const index = new Map<string, PurchaseEntry>();
  for (const g of gstr2b) {
    index.set(`${g.supplierGstin.trim().toUpperCase()}::${g.invoiceNo.trim().toUpperCase()}`, g);
  }

  return books.map((b) => {
    const key = `${b.supplierGstin.trim().toUpperCase()}::${b.invoiceNo.trim().toUpperCase()}`;
    const match = index.get(key);
    if (!match) {
      return {
        invoiceNo: b.invoiceNo,
        supplierGstin: b.supplierGstin,
        booksTotalInr: b.totalInr,
        gstr2bTotalInr: null,
        varianceInr: b.totalInr,
        status: 'MISSING_IN_GSTR2B',
      };
    }

    const diff = r2(Math.abs(b.totalInr - match.totalInr));
    const status: ReconStatus =
      diff === 0 ? 'EXACT_MATCH' : diff <= toleranceInr ? 'ROUNDED_TOLERANCE_MATCH' : 'AMOUNT_MISMATCH';

    return {
      invoiceNo: b.invoiceNo,
      supplierGstin: b.supplierGstin,
      booksTotalInr: b.totalInr,
      gstr2bTotalInr: match.totalInr,
      varianceInr: diff,
      status,
    };
  });
}
