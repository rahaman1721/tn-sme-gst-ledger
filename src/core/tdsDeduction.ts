export interface Section51TdsResult {
  tdsApplicable: boolean;
  contractTaxableValueInr: number;
  tdsCgstInr: number;
  tdsSgstInr: number;
  tdsIgstInr: number;
  totalTdsWithheldInr: number;
}

const r2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

/**
 * Evaluates GST Section 51 TDS (2%: 1% CGST + 1% SGST or 2% IGST) for PSU/Government contracts > INR 2,50,000.
 */
export function evaluateSection51Tds(params: {
  isGovtOrPsuBuyer: boolean;
  contractTaxableValueInr: number;
  isIntraState: boolean;
}): Section51TdsResult {
  if (!Number.isFinite(params.contractTaxableValueInr) || params.contractTaxableValueInr < 0) {
    throw new Error('Contract taxable value must be a non-negative finite number.');
  }

  const applicable = params.isGovtOrPsuBuyer && params.contractTaxableValueInr > 250_000;
  if (!applicable) {
    return {
      tdsApplicable: false,
      contractTaxableValueInr: params.contractTaxableValueInr,
      tdsCgstInr: 0,
      tdsSgstInr: 0,
      tdsIgstInr: 0,
      totalTdsWithheldInr: 0,
    };
  }

  const totalTds = r2(params.contractTaxableValueInr * 0.02);
  const cgst = params.isIntraState ? r2(params.contractTaxableValueInr * 0.01) : 0;
  const sgst = params.isIntraState ? r2(totalTds - cgst) : 0;
  const igst = params.isIntraState ? 0 : totalTds;

  return {
    tdsApplicable: true,
    contractTaxableValueInr: params.contractTaxableValueInr,
    tdsCgstInr: cgst,
    tdsSgstInr: sgst,
    tdsIgstInr: igst,
    totalTdsWithheldInr: totalTds,
  };
}
