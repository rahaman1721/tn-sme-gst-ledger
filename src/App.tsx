import React, { useMemo, useState } from 'react';
import { Download, FileSpreadsheet, IndianRupee, QrCode, ShieldCheck } from 'lucide-react';
import { computeGstInvoice } from './core/gstCalculator.ts';
import { validateGstin } from './core/gstinValidator.ts';
import { SME_HSN_CATALOG } from './core/hsnCatalog.ts';
import { generateSequentialInvoiceNumber } from './core/invoiceNumbering.ts';
import { buildUpiPaymentUri } from './core/upiDeepLink.ts';
import { exportGstr1InvoiceCsv } from './core/csvLedgerExporter.ts';
import type { InvoiceLineInput } from './core/types.ts';

const INITIAL_LINES: InvoiceLineInput[] = [
  {
    id: 'line-1',
    description: 'Cold-Pressed Virgin Coconut Oil (Retail Pack)',
    hsnCode: '151311',
    quantity: 12,
    unitPriceInr: 420,
    gstRate: 5,
  },
  {
    id: 'line-2',
    description: 'Industrial Threaded Fasteners & Bolts',
    hsnCode: '731815',
    quantity: 4,
    unitPriceInr: 850,
    gstRate: 18,
  },
];

export function App() {
  const [sellerGstin, setSellerGstin] = useState('33AABCU9603R1ZM');
  const [buyerGstin, setBuyerGstin] = useState('33AAACH7409R1Z2');
  const [payeeVpa, setPayeeVpa] = useState('maduraicoconuts@okaxis');
  const [lines, setLines] = useState<InvoiceLineInput[]>(INITIAL_LINES);
  const [csvPreview, setCsvPreview] = useState<string | null>(null);

  const sellerCheck = useMemo(() => validateGstin(sellerGstin), [sellerGstin]);
  const buyerCheck = useMemo(() => validateGstin(buyerGstin), [buyerGstin]);
  const invoiceNumber = useMemo(() => generateSequentialInvoiceNumber(42, 'MDU'), []);

  const invoice = useMemo(
    () =>
      computeGstInvoice({
        invoiceNumber,
        sellerStateCode: sellerCheck.stateCode ?? '33',
        buyerStateCode: buyerCheck.stateCode ?? '33',
        lines,
      }),
    [invoiceNumber, sellerCheck.stateCode, buyerCheck.stateCode, lines],
  );

  const upiUri = useMemo(() => {
    try {
      return buildUpiPaymentUri({
        payeeVpa,
        payeeName: 'Madurai SME Supplies',
        amountInr: invoice.grandTotalInr,
        transactionRef: invoice.invoiceNumber.replace(/\//g, '-'),
        transactionNote: `GST Invoice ${invoice.invoiceNumber}`,
      });
    } catch (err) {
      return err instanceof Error ? err.message : 'Invalid UPI details';
    }
  }, [payeeVpa, invoice.grandTotalInr, invoice.invoiceNumber]);

  const addCatalogItem = (hsnCode: string) => {
    const spec = SME_HSN_CATALOG.find((x) => x.hsnCode === hsnCode);
    if (!spec) return;
    setLines((prev) => [
      ...prev,
      {
        id: `line-${Date.now()}`,
        description: spec.description,
        hsnCode: spec.hsnCode,
        quantity: 1,
        unitPriceInr: 1000,
        gstRate: spec.defaultGstRate,
      },
    ]);
  };

  return (
    <div className="shell">
      <header className="header">
        <div>
          <h1 style={{ margin: 0, fontSize: 22 }}>TN SME GST &amp; UPI Invoice Ledger</h1>
          <div style={{ color: 'var(--muted)', fontSize: 13 }}>
            GSTIN State Auto-Detection · Intra-State CGST+SGST vs Inter-State IGST · Safe GSTR-1 CSV
          </div>
        </div>
        <span className="pill" style={{ color: 'var(--teal)', borderColor: 'var(--teal)' }}>
          <ShieldCheck size={14} style={{ verticalAlign: 'middle', marginRight: 4 }} />
          Invoice {invoice.invoiceNumber}
        </span>
      </header>

      <div className="grid-2">
        <section className="card">
          <h3 style={{ marginTop: 0 }}>Taxpayer &amp; UPI Settlement Setup</h3>
          <label style={{ fontSize: 12, color: 'var(--muted)' }}>Seller GSTIN ({sellerCheck.reason})</label>
          <input className="input" value={sellerGstin} onChange={(e) => setSellerGstin(e.target.value)} />

          <label style={{ fontSize: 12, color: 'var(--muted)' }}>Buyer GSTIN ({buyerCheck.reason})</label>
          <input className="input" value={buyerGstin} onChange={(e) => setBuyerGstin(e.target.value)} />

          <label style={{ fontSize: 12, color: 'var(--muted)' }}>Merchant UPI VPA</label>
          <input className="input" value={payeeVpa} onChange={(e) => setPayeeVpa(e.target.value)} />

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 6 }}>
            {SME_HSN_CATALOG.slice(0, 4).map((item) => (
              <button key={item.hsnCode} type="button" className="btn" onClick={() => addCatalogItem(item.hsnCode)}>
                + HSN {item.hsnCode} ({item.defaultGstRate}%)
              </button>
            ))}
          </div>
        </section>

        <section className="card">
          <h3 style={{ marginTop: 0, display: 'flex', alignItems: 'center', gap: 6 }}>
            <IndianRupee size={16} /> Tax Regime:{' '}
            {invoice.isIntraState ? 'Tamil Nadu Intra-State (CGST + SGST)' : 'Inter-State Supply (IGST)'}
          </h3>
          <table>
            <thead>
              <tr>
                <th>Taxable</th>
                <th>CGST</th>
                <th>SGST</th>
                <th>IGST</th>
                <th>Grand Total</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>₹{invoice.totalTaxableInr.toFixed(2)}</td>
                <td>₹{invoice.totalCgstInr.toFixed(2)}</td>
                <td>₹{invoice.totalSgstInr.toFixed(2)}</td>
                <td>₹{invoice.totalIgstInr.toFixed(2)}</td>
                <td>
                  <strong>₹{invoice.grandTotalInr.toFixed(2)}</strong>
                </td>
              </tr>
            </tbody>
          </table>

          <div style={{ marginTop: 14, fontSize: 12, color: 'var(--muted)', wordBreak: 'break-all' }}>
            <QrCode size={14} style={{ verticalAlign: 'middle', marginRight: 5 }} />
            <strong>UPI URI:</strong> {upiUri}
          </div>

          <button
            type="button"
            className="btn btn-teal"
            style={{ marginTop: 12 }}
            onClick={() =>
              setCsvPreview(exportGstr1InvoiceCsv([invoice], { [invoice.invoiceNumber]: buyerCheck.normalized }))
            }
          >
            <Download size={14} style={{ verticalAlign: 'middle', marginRight: 5 }} />
            Generate GSTR-1 CSV Export
          </button>
        </section>
      </div>

      <section className="card">
        <h3 style={{ marginTop: 0, display: 'flex', alignItems: 'center', gap: 6 }}>
          <FileSpreadsheet size={16} /> Line Items ({invoice.lines.length})
        </h3>
        <table>
          <thead>
            <tr>
              <th>HSN</th>
              <th>Item</th>
              <th>Qty × Rate</th>
              <th>GST %</th>
              <th>Taxable</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            {invoice.lines.map((l) => (
              <tr key={l.id}>
                <td>{l.hsnCode}</td>
                <td>{l.description}</td>
                <td>
                  {l.quantity} × ₹{l.unitPriceInr}
                </td>
                <td>{l.gstRate}%</td>
                <td>₹{l.taxableValueInr.toFixed(2)}</td>
                <td>₹{l.lineTotalInr.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {csvPreview && (
        <section className="card">
          <h4 style={{ marginTop: 0 }}>Sanitized GSTR-1 CSV Ledger Output</h4>
          <pre>{csvPreview}</pre>
        </section>
      )}
    </div>
  );
}
export default App;
