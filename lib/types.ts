export type UseIntent = "owner occupied" | "investment";
export type RateType = "fixed" | "variable";
export type InterestType = "interest only" | "principal and interest";
export type RepayFrequency = "weekly" | "fortnightly" | "monthly";

// Mirrors C360 agent_customer_loan_splits (the fields the comparison engine needs)
export interface LoanSplit {
  id: string;
  accountNumber: string;
  lenderName: string;
  productName: string;
  rate: number; // current rate % p.a.
  loanAmount: number;
  outstandingAmount: number;
  terms: number; // remaining term, years
  useIntent: UseIntent;
  rateType: RateType;
  interestType: InterestType;
  repayFrequency: RepayFrequency;
  startDate: string;
  clawbackDate: string; // date until which clawback applies
  fixedRateYears: number | null;
  fixedExpiryDate: string | null;
  propertyAddress: string;
  propertyValue: number; // from security propertyPrice
  upfrontCommission: number; // broker's upfront commission on this loan
}

export interface Client {
  id: string;
  name: string;
  email: string;
  loans: LoanSplit[];
}

// Lender Product Database record (section 5.2 of solution doc)
export interface LenderProduct {
  productId: string;
  lenderName: string;
  productName: string;
  useIntent: UseIntent;
  rateType: RateType;
  interestType: InterestType;
  advertisedRate: number;
  comparisonRate: number;
  ongoingFeeMonthly: number;
  upfrontFee: number;
  maxLvr: number;
  minLoanAmount: number;
  maxLoanAmount: number;
  fixedTermYears: number | null;
  offsetAccount: boolean;
  redrawFacility: boolean;
  extraRepaymentsAllowed: boolean;
  effectiveDate: string;
  isActive: boolean;
}

export interface BrokerPanel {
  preferredLenders: string[];
  excludedLenders: string[];
  showAllLenders: boolean;
}

export type RecommendationFlag =
  | "recommended"
  | "consider-clawback"
  | "not-recommended";

export interface ScoredOffer {
  product: LenderProduct;
  rank: number;
  score: number; // 0-100 normalised composite
  rateDelta: number; // current - offered, in % points
  monthlySaving: number;
  annualSaving: number;
  clawbackCost: number;
  clawbackActive: boolean;
  breakevenMonths: number | null; // null when no cost to recoup
  netBenefit3yr: number;
  flag: RecommendationFlag;
}

export interface ComparisonResult {
  loan: LoanSplit;
  eligibleCount: number;
  totalMatchingType: number; // before panel filter, for "N hidden by panel" hint
  offers: ScoredOffer[];
  clawbackMonthsRemaining: number;
}
