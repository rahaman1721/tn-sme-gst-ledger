export interface TaxHeadBalances {
  igstInr: number;
  cgstInr: number;
  sgstInr: number;
}

export interface Pmt06ChallanInput {
  outputTax: TaxHeadBalances;
  eligibleItc: TaxHeadBalances;
  interestInr?: number;
  lateFeeInr?: number;
}

export interface Pmt06ChallanAllocation {
  itcSetOff: {
    igstUsedForIgst: number;
    igstUsedForCgst: number;
    igstUsedForSgst: number;
    cgstUsedForCgst: number;
    cgstUsedForIgst: number;
    sgstUsedForSgst: number;
    sgstUsedForIgst: number;
  };
  cashRequired: TaxHeadBalances & {
    interestInr: number;
    lateFeeInr: number;
    totalCashChallanInr: number;
  };
  remainingItc: TaxHeadBalances;
}

const r2 = (n: number) => Math.max(0, Math.round(n * 100) / 100);

/**
 * Computes Rule 88A GST Input Tax Credit utilization order and PMT-06 Electronic Cash Ledger challan.
 * Statutory sequence: IGST credit must be exhausted completely before utilizing CGST or SGST credits,
 * and cross-utilization between CGST and SGST is prohibited.
 */
export function buildPmt06Challan(input: Pmt06ChallanInput): Pmt06ChallanAllocation {
  let remOutIgst = r2(input.outputTax.igstInr);
  let remOutCgst = r2(input.outputTax.cgstInr);
  let remOutSgst = r2(input.outputTax.sgstInr);

  let poolIgst = r2(input.eligibleItc.igstInr);
  let poolCgst = r2(input.eligibleItc.cgstInr);
  let poolSgst = r2(input.eligibleItc.sgstInr);

  const igstUsedForIgst = Math.min(poolIgst, remOutIgst);
  poolIgst = r2(poolIgst - igstUsedForIgst);
  remOutIgst = r2(remOutIgst - igstUsedForIgst);

  const igstUsedForCgst = Math.min(poolIgst, remOutCgst);
  poolIgst = r2(poolIgst - igstUsedForCgst);
  remOutCgst = r2(remOutCgst - igstUsedForCgst);

  const igstUsedForSgst = Math.min(poolIgst, remOutSgst);
  poolIgst = r2(poolIgst - igstUsedForSgst);
  remOutSgst = r2(remOutSgst - igstUsedForSgst);

  const cgstUsedForCgst = Math.min(poolCgst, remOutCgst);
  poolCgst = r2(poolCgst - cgstUsedForCgst);
  remOutCgst = r2(remOutCgst - cgstUsedForCgst);

  const cgstUsedForIgst = Math.min(poolCgst, remOutIgst);
  poolCgst = r2(poolCgst - cgstUsedForIgst);
  remOutIgst = r2(remOutIgst - cgstUsedForIgst);

  const sgstUsedForSgst = Math.min(poolSgst, remOutSgst);
  poolSgst = r2(poolSgst - sgstUsedForSgst);
  remOutSgst = r2(remOutSgst - sgstUsedForSgst);

  const sgstUsedForIgst = Math.min(poolSgst, remOutIgst);
  poolSgst = r2(poolSgst - sgstUsedForIgst);
  remOutIgst = r2(remOutIgst - sgstUsedForIgst);

  const interestInr = r2(input.interestInr ?? 0);
  const lateFeeInr = r2(input.lateFeeInr ?? 0);
  const totalCashChallanInr = r2(remOutIgst + remOutCgst + remOutSgst + interestInr + lateFeeInr);

  return {
    itcSetOff: {
      igstUsedForIgst,
      igstUsedForCgst,
      igstUsedForSgst,
      cgstUsedForCgst,
      cgstUsedForIgst,
      sgstUsedForSgst,
      sgstUsedForIgst,
    },
    cashRequired: {
      igstInr: remOutIgst,
      cgstInr: remOutCgst,
      sgstInr: remOutSgst,
      interestInr,
      lateFeeInr,
      totalCashChallanInr,
    },
    remainingItc: {
      igstInr: poolIgst,
      cgstInr: poolCgst,
      sgstInr: poolSgst,
    },
  };
}
