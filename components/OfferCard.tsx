"use client";

import { ScoredOffer } from "@/lib/types";
import { fmtCurrency } from "@/lib/engine";
import { Icon, paths } from "./icons";

const FLAG_STYLES = {
  recommended: {
    label: "Recommended",
    chip: "bg-emerald-50 text-emerald-700 border-emerald-200",
    dot: "bg-emerald-500",
  },
  "consider-clawback": {
    label: "Consider clawback cost",
    chip: "bg-amber-50 text-amber-700 border-amber-200",
    dot: "bg-amber-500",
  },
  "not-recommended": {
    label: "Not recommended",
    chip: "bg-rose-50 text-rose-700 border-rose-200",
    dot: "bg-rose-500",
  },
} as const;

function Stat({
  label,
  value,
  accent = false,
}: {
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <div>
      <p className="text-[11px] uppercase tracking-wide text-slate-500">{label}</p>
      <p
        className={`text-sm font-semibold ${accent ? "text-emerald-600" : "text-slate-900"}`}
      >
        {value}
      </p>
    </div>
  );
}

export default function OfferCard({ offer }: { offer: ScoredOffer }) {
  const flag = FLAG_STYLES[offer.flag];
  const features = [
    offer.product.offsetAccount && "Offset",
    offer.product.redrawFacility && "Redraw",
    offer.product.extraRepaymentsAllowed && "Extra repayments",
  ].filter(Boolean) as string[];

  return (
    <div
      className={`rounded-xl border bg-white p-4 transition-shadow duration-200 hover:shadow-md ${
        offer.rank === 1 ? "border-emerald-300 ring-1 ring-emerald-200" : "border-slate-200"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <span
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sm font-bold ${
              offer.rank === 1
                ? "bg-emerald-600 text-white"
                : "bg-slate-100 text-slate-600"
            }`}
          >
            {offer.rank}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-slate-900">
              {offer.product.lenderName}{" "}
              <span className="font-medium text-slate-600">
                — {offer.product.productName}
              </span>
            </p>
            <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-slate-500">
              <span>
                Rate{" "}
                <span className="font-semibold text-slate-800">
                  {offer.product.advertisedRate.toFixed(2)}%
                </span>
              </span>
              <span>
                Comparison{" "}
                <span className="font-semibold text-slate-800">
                  {offer.product.comparisonRate.toFixed(2)}%
                </span>
              </span>
              <span className="inline-flex items-center gap-1 font-medium text-emerald-600">
                <Icon d={paths.trendingDown} className="h-3.5 w-3.5" />
                −{offer.rateDelta.toFixed(2)} pts
              </span>
            </div>
          </div>
        </div>
        <span
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${flag.chip}`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${flag.dot}`} />
          {flag.label}
        </span>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 border-t border-slate-100 pt-3 sm:grid-cols-3 lg:grid-cols-6">
        <Stat label="Monthly saving" value={fmtCurrency(offer.monthlySaving)} accent />
        <Stat label="Annual saving" value={fmtCurrency(offer.annualSaving)} accent />
        <Stat label="Upfront fee" value={fmtCurrency(offer.product.upfrontFee)} />
        <Stat
          label="Monthly fee"
          value={fmtCurrency(offer.product.ongoingFeeMonthly)}
        />
        <Stat
          label="Clawback cost"
          value={offer.clawbackActive ? fmtCurrency(offer.clawbackCost) : "—"}
        />
        <Stat
          label="Break-even"
          value={
            offer.breakevenMonths === null
              ? "n/a"
              : offer.breakevenMonths === 0
                ? "Immediate"
                : `${offer.breakevenMonths.toFixed(1)} mo`
          }
        />
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {features.map((f) => (
            <span
              key={f}
              className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600"
            >
              {f}
            </span>
          ))}
          {features.length === 0 && (
            <span className="text-[11px] text-slate-400">No extra features</span>
          )}
        </div>
        <p className="text-xs text-slate-500">
          Net benefit (3 yr):{" "}
          <span
            className={`font-bold ${offer.netBenefit3yr > 0 ? "text-emerald-600" : "text-rose-600"}`}
          >
            {fmtCurrency(offer.netBenefit3yr)}
          </span>
          <span className="ml-3 text-slate-400">
            Score {offer.score.toFixed(0)}/100
          </span>
        </p>
      </div>
    </div>
  );
}
