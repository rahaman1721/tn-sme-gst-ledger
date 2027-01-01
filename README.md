# TN SME GST & UPI Invoice Ledger

A 100% browser-local TypeScript & React 19 GST compliance and invoicing workbench tailored for Tamil Nadu micro and small businesses (MSMEs).

## Core Capabilities (v1.3)
- **GSTIN Validator (`src/core/gstinValidator.ts`)** & **State Code Registry (`src/core/indianStates.ts`)**: Verifies 15-character Indian GSTINs and maps state codes (`01`–`38`, highlighting `33 Tamil Nadu`).
- **Intra-State / Inter-State GST Engine (`src/core/gstCalculator.ts`)** & **Credit Notes (`src/core/creditNoteEngine.ts`)**: Computes paise-rounded CGST+SGST or IGST and bounded sales-return credit adjustments.
- **Section 17(5) Blocked ITC & PMT-06 Cash Challan (`src/core/itcEligibility.ts`, `gstPaymentChallan.ts`)**: Classifies input tax credit admissibility, enforces Rule 88A IGST-first utilization, and previews PMT-06 net cash liability.
- **GSTR-3B Late Fee, Section 50 Interest & Vendor Risk (`src/core/lateFeeCalculator.ts`, `vendorComplianceScorer.ts`)**: Computes statutory daily late fees, 18% p.a. cash-tax interest, and 0–100 supplier compliance tiers.
- **GSTR-2B Reconciliation & Bulk CSV (`src/core/reconciliationMatcher.ts`, `bulkCsvParser.ts`)**: Matches purchase ledgers against GSTR-2B vendor invoices and parses batch CSV rows safely.
- **HSN Summary Print Model & Slab Guard (`src/core/invoicePdfPrintModel.ts`, `hsnRateValidator.ts`)**: Groups tax summaries by HSN + rate and enforces official Indian GST slabs (`0–28%`).
- **GSTR-3B & Reverse Charge (`src/core/gstr3bSummary.ts`, `src/core/reverseCharge.ts`)**: Aggregates outward Table 3.1(a)/3.1(c) supplies alongside inward RCM liabilities.
- **NIC E-Invoice v1.1 & E-Way Bill (`src/core/eInvoiceBuilder.ts`, `src/core/ewayBillCheck.ts`)**: Generates valid B2B E-Invoice JSON and enforces TN INR 1,00,000 vs inter-state INR 50,000 E-Way thresholds.
- **Section 51 TDS & Section 10 Composition (`src/core/tdsDeduction.ts`, `src/core/compositionScheme.ts`)**: Evaluates 2% PSU contract TDS (> INR 2.5L) and 1% composition turnover limits.
- **NPCI UPI Deep Link & Formula-Safe GSTR-1 CSV (`src/core/upiDeepLink.ts`, `src/core/csvLedgerExporter.ts`)** + **Indian Lakh/Crore Words (`src/core/amountInWords.ts`)**.

## Verification
```bash
npm install
npm run typecheck
npm test
npm run build
```
