import {
  BrokerPanel,
  ComparisonResult,
  LenderProduct,
  LoanSplit,
  RecommendationFlag,
  ScoredOffer,
} from "./types";

// Default scoring weights (section 6.2 of the solution doc)
export const WEIGHTS = {
  rateSaving: 0.4,
  comparisonRate: 0.25,
  monthlyFee: 0.15,
  upfrontCost: 0.1,
  features: 0.1,
};

const CLAWBACK_PERIOD_MONTHS = 24; // standard 2-year clawback window

function monthsBetween(from: Date, to: Date): number {
  return Math.max(
    0,
    (to.getFullYear() - from.getFullYear()) * 12 +
      (to.getMonth() - from.getMonth())
  );
}

function passesPanel(product: LenderProduct, panel: BrokerPanel): boolean {
  if (panel.excludedLenders.includes(product.lenderName)) return false;
  if (panel.showAllLenders) return true;
  return panel.preferredLenders.includes(product.lenderName);
}

function hardFilter(loan: LoanSplit, product: LenderProduct): boolean {
  return (
    product.isActive &&
    product.useIntent === loan.useIntent &&
    product.rateType === loan.rateType &&
    product.interestType === loan.interestType &&
    loan.outstandingAmount >= product.minLoanAmount &&
    loan.outstandingAmount <= product.maxLoanAmount &&
    // LVR check using property value from the C360 security record
    (loan.outstandingAmount / loan.propertyValue) * 100 <= product.maxLvr &&
    // only surface products that actually beat the current rate
    product.advertisedRate < loan.rate
  );
}

function featureScore(p: LenderProduct): number {
  return (
    (p.offsetAccount ? 1 : 0) +
    (p.redrawFacility ? 1 : 0) +
    (p.extraRepaymentsAllowed ? 1 : 0)
  );
}

// Normalise a value within the pool to 0..1 (higher = better)
function normalise(value: number, min: number, max: number, invert = false): number {
  if (max === min) return 1;
  const n = (value - min) / (max - min);
  return invert ? 1 - n : n;
}

function flagFor(offer: {
  clawbackActive: boolean;
  breakevenMonths: number | null;
  netBenefit3yr: number;
}): RecommendationFlag {
  if (offer.netBenefit3yr <= 0) return "not-recommended";
  if (offer.clawbackActive && (offer.breakevenMonths ?? 0) > 12)
    return "consider-clawback";
  return "recommended";
}

export function compareLoan(
  loan: LoanSplit,
  catalogue: LenderProduct[],
  panel: BrokerPanel,
  today: Date = new Date()
): ComparisonResult {
  const typeMatches = catalogue.filter((p) => hardFilter(loan, p));
  const eligible = typeMatches.filter((p) => passesPanel(p, panel));

  // Clawback (section 6.3): pro-rata share of upfront commission over the window
  const clawbackDate = new Date(loan.clawbackDate);
  const clawbackActive = today < clawbackDate;
  const monthsRemaining = clawbackActive ? monthsBetween(today, clawbackDate) : 0;
  const clawbackCost = clawbackActive
    ? loan.upfrontCommission * (monthsRemaining / CLAWBACK_PERIOD_MONTHS)
    : 0;

  if (eligible.length === 0) {
    return {
      loan,
      eligibleCount: 0,
      totalMatchingType: typeMatches.length,
      offers: [],
      clawbackMonthsRemaining: monthsRemaining,
    };
  }

  const rateSavings = eligible.map(
    (p) => ((loan.rate - p.advertisedRate) / 100) * loan.outstandingAmount
  );
  const compRates = eligible.map((p) => p.comparisonRate);
  const fees = eligible.map((p) => p.ongoingFeeMonthly);
  const upfronts = eligible.map((p) => p.upfrontFee);
  const features = eligible.map(featureScore);

  const bounds = (arr: number[]) => [Math.min(...arr), Math.max(...arr)] as const;
  const [rsMin, rsMax] = bounds(rateSavings);
  const [crMin, crMax] = bounds(compRates);
  const [feMin, feMax] = bounds(fees);
  const [upMin, upMax] = bounds(upfronts);
  const [ftMin, ftMax] = bounds(features);

  const scored: ScoredOffer[] = eligible.map((p, i) => {
    const annualSaving = rateSavings[i];
    const monthlySaving = annualSaving / 12;
    const totalSwitchCost = clawbackCost + p.upfrontFee;
    const breakevenMonths =
      totalSwitchCost > 0 && monthlySaving > 0
        ? totalSwitchCost / monthlySaving
        : totalSwitchCost > 0
          ? null
          : 0;
    const netBenefit3yr =
      annualSaving * 3 - totalSwitchCost - p.ongoingFeeMonthly * 36;

    const score =
      100 *
      (WEIGHTS.rateSaving * normalise(annualSaving, rsMin, rsMax) +
        WEIGHTS.comparisonRate * normalise(p.comparisonRate, crMin, crMax, true) +
        WEIGHTS.monthlyFee * normalise(p.ongoingFeeMonthly, feMin, feMax, true) +
        WEIGHTS.upfrontCost * normalise(p.upfrontFee, upMin, upMax, true) +
        WEIGHTS.features * normalise(featureScore(p), ftMin, ftMax));

    const partial = {
      clawbackActive,
      breakevenMonths,
      netBenefit3yr,
    };

    return {
      product: p,
      rank: 0,
      score,
      rateDelta: loan.rate - p.advertisedRate,
      monthlySaving,
      annualSaving,
      clawbackCost,
      clawbackActive,
      breakevenMonths,
      netBenefit3yr,
      flag: flagFor(partial),
    };
  });

  scored.sort((a, b) => b.score - a.score);
  const ranked = scored.map((o, i) => ({ ...o, rank: i + 1 }));

  return {
    loan,
    eligibleCount: eligible.length,
    totalMatchingType: typeMatches.length,
    offers: ranked, // full ranked list; UI surfaces Top 5 by default
    clawbackMonthsRemaining: monthsRemaining,
  };
}

export function fmtCurrency(n: number, decimals = 0): string {
  return n.toLocaleString("en-AU", {
    style: "currency",
    currency: "AUD",
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function toCsv(result: ComparisonResult): string {
  const header = [
    "Rank",
    "Lender",
    "Product",
    "Rate %",
    "Comparison Rate %",
    "Monthly Saving",
    "Annual Saving",
    "Upfront Fee",
    "Monthly Fee",
    "Clawback Cost",
    "Break-even (months)",
    "Net Benefit 3yr",
    "Flag",
  ].join(",");
  const rows = result.offers.map((o) =>
    [
      o.rank,
      o.product.lenderName,
      `"${o.product.productName}"`,
      o.product.advertisedRate,
      o.product.comparisonRate,
      o.monthlySaving.toFixed(0),
      o.annualSaving.toFixed(0),
      o.product.upfrontFee,
      o.product.ongoingFeeMonthly,
      o.clawbackCost.toFixed(0),
      o.breakevenMonths === null ? "n/a" : o.breakevenMonths.toFixed(1),
      o.netBenefit3yr.toFixed(0),
      o.flag,
    ].join(",")
  );
  return [header, ...rows].join("\n");
}
