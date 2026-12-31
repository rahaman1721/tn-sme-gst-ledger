import type { GstRate, InvoiceLineInput } from './types.ts';

const VALID_RATES = new Set<number>([0, 5, 12, 18, 28]);

export interface BulkCsvParseResult {
  validLines: InvoiceLineInput[];
  rejectedRows: Array<{ rowNumber: number; reason: string }>;
}

export function parseBulkInvoiceCsv(csvText: string, maxRows = 500): BulkCsvParseResult {
  const rows = csvText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const dataRows = rows[0]?.toLowerCase().startsWith('description,') ? rows.slice(1) : rows;
  if (dataRows.length > maxRows) {
    throw new Error(`CSV batch exceeds limit of ${maxRows} rows.`);
  }

  const validLines: InvoiceLineInput[] = [];
  const rejectedRows: BulkCsvParseResult['rejectedRows'] = [];

  dataRows.forEach((rawRow, idx) => {
    const parts = rawRow.split(',').map((cell) => cell.trim());
    const [description, hsnCode, qtyStr, priceStr, rateStr] = parts;
    const qty = Number(qtyStr);
    const price = Number(priceStr);
    const rate = Number(rateStr);

    if (!description || !hsnCode || !/^\d{4,8}$/.test(hsnCode)) {
      rejectedRows.push({ rowNumber: idx + 1, reason: 'Invalid description or HSN code.' });
      return;
    }
    if (!Number.isFinite(qty) || qty <= 0 || !Number.isFinite(price) || price < 0 || !VALID_RATES.has(rate)) {
      rejectedRows.push({ rowNumber: idx + 1, reason: 'Invalid quantity, unit price, or GST slab.' });
      return;
    }

    validLines.push({
      id: `csv-${idx + 1}`,
      description,
      hsnCode,
      quantity: qty,
      unitPriceInr: price,
      gstRate: rate as GstRate,
    });
  });

  return { validLines, rejectedRows };
}
