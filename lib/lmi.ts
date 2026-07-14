// LMI Fee Estimator — modelled on Helia's public estimator
// (helia.com.au/the-hub/calculators-estimators/lmi-fee-estimator).
// Inputs mirror Helia's: property value, deposit, FHB, loan term band, occupancy.
// Rate matrix is an indicative Helia-derived table (LVR band x loan-size band),
// premium = rate% x loan amount, + GST, + state stamp duty on the premium.

export type LoanTermBand = "up-to-30" | "31-35" | "36-40";
export type Occupancy = "owner occupied" | "investment";
export type AuState = "NSW" | "VIC" | "QLD" | "SA" | "WA" | "TAS" | "NT" | "ACT";

export interface LmiInput {
  propertyValue: number;
  deposit: number;
  firstHomeBuyer: boolean;
  loanTermBand: LoanTermBand;
  occupancy: Occupancy;
  state: AuState;
}

export interface LmiResult {
  loanAmount: number;
  lvr: number; // %
  status: "no-lmi" | "ok" | "unavailable";
  message?: string;
  baseRate?: number; // % of loan amount, from matrix
  adjustedRate?: number; // after loadings/discounts
  premiumExGst?: number;
  gst?: number;
  stampDuty?: number;
  stampDutyRate?: number;
  totalPremium?: number; // upfront, incl GST + stamp duty
  monthlyEstimate?: number; // indicative monthly premium option
  loadings?: { label: string; factor: number }[];
}

// Loan-size band upper bounds (AUD)
const LOAN_BANDS = [300_000, 500_000, 600_000, 750_000, 1_000_000];

// Rows: LVR band upper bound (exclusive lower bound = previous row).
// Indicative full-doc premium rates (% of loan amount), Helia-derived.
const RATE_MATRIX: { maxLvr: number; rates: number[] }[] = [
  { maxLvr: 81, rates: [0.475, 0.568, 0.904, 0.904, 0.913] },
  { maxLvr: 82, rates: [0.485, 0.568, 0.904, 0.904, 0.913] },
  { maxLvr: 83, rates: [0.596, 0.699, 0.932, 1.09, 1.109] },
  { maxLvr: 84, rates: [0.662, 0.829, 0.96, 1.09, 1.146] },
  { maxLvr: 85, rates: [0.727, 0.969, 1.165, 1.333, 1.407] },
  { maxLvr: 86, rates: [0.876, 1.081, 1.258, 1.407, 1.463] },
  { maxLvr: 87, rates: [0.932, 1.146, 1.407, 1.631, 1.733] },
  { maxLvr: 88, rates: [1.062, 1.305, 1.463, 1.631, 1.752] },
  { maxLvr: 89, rates: [1.295, 1.621, 1.948, 2.218, 2.395] },
  { maxLvr: 90, rates: [1.463, 1.873, 2.18, 2.367, 2.516] },
  { maxLvr: 91, rates: [2.013, 2.618, 3.513, 3.783, 3.82] },
  { maxLvr: 92, rates: [2.013, 2.674, 3.569, 3.867, 3.932] },
  { maxLvr: 93, rates: [2.33, 3.028, 3.802, 4.081, 4.156] },
  { maxLvr: 94, rates: [2.376, 3.028, 3.802, 4.286, 4.324] },
  { maxLvr: 95, rates: [2.609, 3.345, 3.998, 4.613, 4.603] },
];

// Stamp duty on insurance premiums, by state (% of premium incl GST)
export const STAMP_DUTY: Record<AuState, number> = {
  NSW: 0, // abolished on LMI
  VIC: 10,
  QLD: 9,
  SA: 11,
  WA: 10,
  TAS: 10,
  NT: 10,
  ACT: 0, // abolished
};

const GST_RATE = 0.1;

// Indicative loadings/discounts (configurable business assumptions,
// mirroring the factors Helia's estimator asks for)
const LOADINGS = {
  investment: 1.08,
  term31to35: 1.1,
  term36to40: 1.15,
  firstHomeBuyer: 0.95,
};

export function calcLmi(input: LmiInput): LmiResult {
  const loanAmount = Math.max(0, input.propertyValue - input.deposit);
  const lvr =
    input.propertyValue > 0 ? (loanAmount / input.propertyValue) * 100 : 0;

  if (loanAmount <= 0 || input.propertyValue <= 0) {
    return {
      loanAmount,
      lvr,
      status: "unavailable",
      message: "Enter a property value and a deposit smaller than it.",
    };
  }

  if (lvr <= 80) {
    return {
      loanAmount,
      lvr,
      status: "no-lmi",
      message:
        "LVR is 80% or below — LMI is generally not required for this loan.",
    };
  }

  if (lvr > 95) {
    return {
      loanAmount,
      lvr,
      status: "unavailable",
      message:
        "LVR is above 95% — outside standard LMI coverage. A larger deposit is required.",
    };
  }

  if (loanAmount > LOAN_BANDS[LOAN_BANDS.length - 1]) {
    return {
      loanAmount,
      lvr,
      status: "unavailable",
      message:
        "Loan amount exceeds $1M — outside this estimator's rate table. Contact the insurer for a quote.",
    };
  }

  const row = RATE_MATRIX.find((r) => lvr <= r.maxLvr)!;
  const bandIdx = LOAN_BANDS.findIndex((max) => loanAmount <= max);
  const baseRate = row.rates[bandIdx];

  const loadings: { label: string; factor: number }[] = [];
  if (input.occupancy === "investment")
    loadings.push({ label: "Investment property", factor: LOADINGS.investment });
  if (input.loanTermBand === "31-35")
    loadings.push({ label: "Loan term 31–35 yrs", factor: LOADINGS.term31to35 });
  if (input.loanTermBand === "36-40")
    loadings.push({ label: "Loan term 36–40 yrs", factor: LOADINGS.term36to40 });
  if (input.firstHomeBuyer)
    loadings.push({
      label: "First home buyer discount",
      factor: LOADINGS.firstHomeBuyer,
    });

  const adjustedRate = loadings.reduce((r, l) => r * l.factor, baseRate);
  const premiumExGst = (adjustedRate / 100) * loanAmount;
  const gst = premiumExGst * GST_RATE;
  const stampDutyRate = STAMP_DUTY[input.state];
  const stampDuty = (premiumExGst + gst) * (stampDutyRate / 100);
  const totalPremium = premiumExGst + gst + stampDuty;

  // Indicative monthly-payment option: total premium spread over 5 years
  // with a small financing loading (Helia offers a monthly premium product;
  // its actual pricing is not public)
  const monthlyEstimate = (totalPremium * 1.15) / 60;

  return {
    loanAmount,
    lvr,
    status: "ok",
    baseRate,
    adjustedRate,
    premiumExGst,
    gst,
    stampDuty,
    stampDutyRate,
    totalPremium,
    monthlyEstimate,
    loadings,
  };
}
