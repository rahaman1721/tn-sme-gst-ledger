# Security Policy — TN SME GST & UPI Invoice Ledger

- **Zero Server Storage:** Tax calculations, GSTIN format checks, and GSTR-1 CSV generation execute strictly client-side in browser memory.
- **CSV Formula Injection Neutralization:** Unsanitized leading characters (`=`, `+`, `-`, `@`, tab, CR) are escaped with a leading apostrophe during CSV generation.
- **UPI URI Constraints:** Strict regex VPA checking and `INR 0.01 – 100,000` limit enforcement prevent malformed payment links.
