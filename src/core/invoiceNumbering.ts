export function formatIndianFinancialYear(date = new Date()): string {
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth() + 1;
  const startYear = month >= 4 ? year : year - 1;
  const endShort = String((startYear + 1) % 100).padStart(2, '0');
  return `${String(startYear).slice(-2)}-${endShort}`;
}

export function generateSequentialInvoiceNumber(sequence: number, prefix = 'TNSME', date = new Date()): string {
  if (!Number.isInteger(sequence) || sequence < 1 || sequence > 999999) {
    throw new Error('Invoice sequence must be an integer between 1 and 999999.');
  }
  const cleanPrefix = prefix.trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6) || 'INV';
  const fy = formatIndianFinancialYear(date);
  return `${cleanPrefix}/${fy}/${String(sequence).padStart(4, '0')}`;
}
