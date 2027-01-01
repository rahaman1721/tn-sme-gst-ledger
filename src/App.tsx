import React, { useMemo, useState } from 'react';
import { Download, FileCode2, FileSpreadsheet, IndianRupee, QrCode, ShieldCheck } from 'lucide-react';
import { computeGstInvoice } from './core/gstCalculator.ts';
import { validateGstin } from './core/gstinValidator.ts';
import { generateSequentialInvoiceNumber } from './core/invoiceNumbering.ts';
import { buildUpiPaymentUri } from './core/upiDeepLink.ts';
import { exportGstr1InvoiceCsv } from './core/csvLedgerExporter.ts';
import { aggregateGstr3bReturn } from './core/gstr3bSummary.ts';
import { buildNicEInvoiceJson } from './core/eInvoiceBuilder.ts';
import { HsnLookupPanel } from './components/HsnLookupPanel.tsx';
import { GstSummaryBanner } from './components/GstSummaryBanner.tsx';
import { InvoiceLineEditor } from './components/InvoiceLineEditor.tsx';
import { ReconciliationPanel } from './components/ReconciliationPanel.tsx';
import { ItcAndInterestPanel } from './components/ItcAndInterestPanel.tsx';
import type { HsnItemSpec, InvoiceLineInput } from './core/types.ts';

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
  const [exportOutput, setExportOutput] = useState<string | null>(null);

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

  const gstr3b = useMemo(() => aggregateGstr3bReturn([invoice]), [invoice]);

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

  const addCatalogItem = (spec: HsnItemSpec) => {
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

  const handleGenerateEInvoice = () => {
    try {
      const json = buildNicEInvoiceJson({
        invoice,
        sellerGstin,
        buyerGstin,
        docDateDdmmyyyy: '29/12/2026',
      });
      setExportOutput(JSON.stringify(json, null, 2));
    } catch (err) {
      setExportOutput(err instanceof Error ? err.message : 'Unable to generate NIC E-Invoice JSON.');
    }
  };

  return (
    <div className="shell">
      <header className="header">
        <div>
          <h1 style={{ margin: 0, fontSize: 22 }}>TN SME GST &amp; UPI Invoice Ledger</h1>
          <div style={{ color: 'var(--muted)', fontSize: 13 }}>
            GSTIN Validation · CGST+SGST / IGST · GSTR-3B · E-Way Bill · NIC E-Invoice v1.1 · Safe CSV
          </div>
        </div>
        <span className="pill" style={{ color: 'var(--teal)', borderColor: 'var(--teal)' }}>
          <ShieldCheck size={14} style={{ verticalAlign: 'middle', marginRight: 4 }} />
          {invoice.invoiceNumber}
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

          <HsnLookupPanel onSelect={addCatalogItem} />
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

          <GstSummaryBanner invoice={invoice} />
          <ReconciliationPanel invoice={invoice} buyerGstin={buyerCheck.normalized} />
          <ItcAndInterestPanel invoice={invoice} buyerGstin={buyerCheck.normalized} />

          <div style={{ marginTop: 10, fontSize: 12, color: 'var(--muted)' }}>
            GSTR-3B Net Liability: <strong>₹{gstr3b.netCashLiabilityInr.toFixed(2)}</strong> (3.1a Outward: ₹
            {gstr3b.table31aOutwardTaxableInr.toFixed(2)})
          </div>

          <div style={{ marginTop: 10, fontSize: 12, color: 'var(--muted)', wordBreak: 'break-all' }}>
            <QrCode size={14} style={{ verticalAlign: 'middle', marginRight: 5 }} />
            <strong>UPI URI:</strong> {upiUri}
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
            <button
              type="button"
              className="btn btn-teal"
              onClick={() =>
                setExportOutput(exportGstr1InvoiceCsv([invoice], { [invoice.invoiceNumber]: buyerCheck.normalized }))
              }
            >
              <Download size={14} style={{ verticalAlign: 'middle', marginRight: 5 }} />
              Generate GSTR-1 CSV
            </button>
            <button type="button" className="btn" onClick={handleGenerateEInvoice}>
              <FileCode2 size={14} style={{ verticalAlign: 'middle', marginRight: 5 }} />
              Preview NIC E-Invoice v1.1 JSON
            </button>
          </div>
        </section>
      </div>

      <section className="card">
        <h3 style={{ marginTop: 0, display: 'flex', alignItems: 'center', gap: 6 }}>
          <FileSpreadsheet size={16} /> Interactive Line Items ({invoice.lines.length})
        </h3>
        <InvoiceLineEditor
          lines={lines}
          onUpdateQty={(id, nextQty) =>
            setLines((prev) => prev.map((l) => (l.id === id ? { ...l, quantity: nextQty } : l)))
          }
          onRemove={(id) => setLines((prev) => prev.filter((l) => l.id !== id))}
        />
      </section>

      {exportOutput && (
        <section className="card">
          <h4 style={{ marginTop: 0 }}>Export / Compliance Preview</h4>
          <pre>{exportOutput}</pre>
        </section>
      )}
    </div>
  );
}
export default App;
