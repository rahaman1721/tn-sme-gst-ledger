# TN SME GST & UPI Invoice Ledger

A 100% browser-local TypeScript & React 19 billing workbench tailored for Tamil Nadu micro and small businesses (MSMEs).

## Core Capabilities
- **GSTIN Validator (`src/core/gstinValidator.ts`)**: Verifies 15-character Indian GSTIN structure and detects Tamil Nadu (`33`) vs inter-state buyer state codes.
- **Intra-State / Inter-State GST Engine (`src/core/gstCalculator.ts`)**: Computes paise-rounded CGST + SGST (50/50 split) or IGST across official GST rate slabs (`0%`, `5%`, `12%`, `18%`, `28%`).
- **NPCI UPI Deep Link Generator (`src/core/upiDeepLink.ts`)**: Produces `upi://pay?...` settlement URIs bounded within NPCI limits (`<= INR 100,000`).
- **Formula-Safe GSTR-1 CSV Exporter (`src/core/csvLedgerExporter.ts`)**: Neutralizes spreadsheet formula prefixes (`=`, `+`, `-`, `@`) cleanly.

## Verification
```bash
npm install
npm run typecheck
npm test
npm run build
```
