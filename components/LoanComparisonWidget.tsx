"use client";

import { useMemo, useState } from "react";
import { BrokerPanel, ComparisonResult, LoanSplit } from "@/lib/types";
import { CLIENTS, DEFAULT_PANEL, PRODUCTS } from "@/lib/data";
import { compareLoan, fmtCurrency, toCsv } from "@/lib/engine";
import OfferCard from "./OfferCard";
import PanelFilter from "./PanelFilter";
import { Icon, paths } from "./icons";

function TypeBadge({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium capitalize text-slate-600">
      {children}
    </span>
  );
}

function clawbackStatus(loan: LoanSplit): { active: boolean; label: string } {
  const d = new Date(loan.clawbackDate);
  const active = new Date() < d;
  return {
    active,
    label: active
      ? `Clawback until ${d.toLocaleDateString("en-AU", { month: "short", year: "numeric" })}`
      : "Clawback expired",
  };
}

export default function LoanComparisonWidget() {
  const [clientId, setClientId] = useState(CLIENTS[0].id);
  const [panel, setPanel] = useState<BrokerPanel>(DEFAULT_PANEL);
  const [showFilter, setShowFilter] = useState(false);
  const [selectedLoanId, setSelectedLoanId] = useState<string | null>(null);
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<ComparisonResult | null>(null);
  const [showAll, setShowAll] = useState(false);

  const TOP_N = 5;

  const client = useMemo(
    () => CLIENTS.find((c) => c.id === clientId)!,
    [clientId]
  );

  const runComparison = (loan: LoanSplit) => {
    setSelectedLoanId(loan.id);
    setRunning(true);
    setResult(null);
    setShowAll(false);
    // simulate the API round-trip to the comparison service
    setTimeout(() => {
      setResult(compareLoan(loan, PRODUCTS, panel));
      setRunning(false);
    }, 650);
  };

  const downloadCsv = () => {
    if (!result) return;
    const blob = new Blob([toCsv(result)], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `loan-comparison-${result.loan.accountNumber}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
      {/* Widget header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-600 text-white">
            <Icon d={paths.trendingDown} className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Loan Comparison &amp; Refinancing
            </h2>
            <p className="text-xs text-slate-500">
              Top 5 refinance options per loan, ranked with clawback impact
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <label htmlFor="client-select" className="sr-only">
            Select client
          </label>
          <div className="relative">
            <select
              id="client-select"
              value={clientId}
              onChange={(e) => {
                setClientId(e.target.value);
                setResult(null);
                setSelectedLoanId(null);
              }}
              className="cursor-pointer appearance-none rounded-lg border border-slate-300 bg-white py-2 pl-3 pr-9 text-sm font-medium text-slate-800 transition-colors duration-150 hover:border-emerald-400 focus:outline-2 focus:outline-emerald-500"
            >
              {CLIENTS.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <Icon
              d={paths.chevronDown}
              className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            />
          </div>
          <button
            onClick={() => setShowFilter((v) => !v)}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-medium transition-colors duration-150 focus:outline-2 focus:outline-emerald-500 ${
              showFilter
                ? "border-emerald-500 bg-emerald-50 text-emerald-700"
                : "border-slate-300 bg-white text-slate-700 hover:border-emerald-400"
            }`}
          >
            <Icon d={paths.filter} className="h-4 w-4" />
            Lender Panel
            {!panel.showAllLenders && (
              <span className="rounded-full bg-emerald-600 px-1.5 text-[10px] font-bold text-white">
                {panel.preferredLenders.length}
              </span>
            )}
          </button>
        </div>
      </div>

      <div className="space-y-4 p-5">
        {showFilter && (
          <PanelFilter
            panel={panel}
            onChange={(p) => {
              setPanel(p);
              // re-run live if a result is on screen
              if (result) setResult(compareLoan(result.loan, PRODUCTS, p));
            }}
            onClose={() => setShowFilter(false)}
          />
        )}

        {/* Loan list */}
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
            {client.name} — {client.loans.length} loan split
            {client.loans.length > 1 ? "s" : ""}
          </p>
          <div className="grid gap-3 lg:grid-cols-2">
            {client.loans.map((loan) => {
              const cb = clawbackStatus(loan);
              const selected = selectedLoanId === loan.id;
              return (
                <div
                  key={loan.id}
                  className={`rounded-xl border p-4 transition-colors duration-150 ${
                    selected
                      ? "border-emerald-400 bg-emerald-50/40"
                      : "border-slate-200 bg-white"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-slate-900">
                        {loan.lenderName}{" "}
                        <span className="font-medium text-slate-500">
                          · {loan.accountNumber}
                        </span>
                      </p>
                      <p className="truncate text-xs text-slate-500">
                        {loan.productName} — {loan.propertyAddress}
                      </p>
                    </div>
                    <p className="shrink-0 text-right">
                      <span className="block text-lg font-extrabold text-slate-900">
                        {loan.rate.toFixed(2)}%
                      </span>
                      <span className="block text-[11px] text-slate-500">
                        current rate
                      </span>
                    </p>
                  </div>

                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    <TypeBadge>{loan.useIntent}</TypeBadge>
                    <TypeBadge>{loan.rateType}</TypeBadge>
                    <TypeBadge>
                      {loan.interestType === "principal and interest"
                        ? "P&I"
                        : "Interest only"}
                    </TypeBadge>
                    <span
                      className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium ${
                        cb.active
                          ? "bg-amber-50 text-amber-700"
                          : "bg-emerald-50 text-emerald-700"
                      }`}
                    >
                      <Icon d={paths.clock} className="h-3 w-3" />
                      {cb.label}
                    </span>
                  </div>

                  <div className="mt-3 flex items-end justify-between gap-2">
                    <p className="text-xs text-slate-500">
                      Outstanding{" "}
                      <span className="text-sm font-bold text-slate-900">
                        {fmtCurrency(loan.outstandingAmount)}
                      </span>
                    </p>
                    <button
                      onClick={() => runComparison(loan)}
                      disabled={running}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-sm font-semibold text-white transition-colors duration-150 hover:bg-emerald-700 focus:outline-2 focus:outline-offset-2 focus:outline-emerald-500 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Icon d={paths.sparkle} className="h-4 w-4" />
                      {running && selected ? "Comparing…" : "Find Better Deals"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Results */}
        {running && (
          <div className="space-y-3" aria-live="polite" aria-busy="true">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Matching against lender product database…
            </p>
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-28 animate-pulse rounded-xl border border-slate-200 bg-slate-100"
              />
            ))}
          </div>
        )}

        {result && !running && (
          <div aria-live="polite">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  {showAll
                    ? `All ${result.offers.length} refinancing options`
                    : `Top ${Math.min(TOP_N, result.offers.length)} refinancing options`}
                  <span className="ml-2 font-medium text-slate-500">
                    for {result.loan.lenderName} · {result.loan.accountNumber}
                  </span>
                </h3>
                <p className="text-xs text-slate-500">
                  {result.eligibleCount} eligible products matched{" "}
                  {result.totalMatchingType > result.eligibleCount && (
                    <span className="text-amber-600">
                      ({result.totalMatchingType - result.eligibleCount} hidden by
                      your lender panel)
                    </span>
                  )}
                  {result.clawbackMonthsRemaining > 0 && (
                    <span>
                      {" "}
                      · clawback window: {result.clawbackMonthsRemaining} months
                      remaining
                    </span>
                  )}
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={downloadCsv}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors duration-150 hover:border-emerald-400 hover:text-emerald-700 focus:outline-2 focus:outline-emerald-500"
                >
                  <Icon d={paths.download} className="h-3.5 w-3.5" />
                  CSV
                </button>
                <button
                  onClick={() => window.print()}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors duration-150 hover:border-emerald-400 hover:text-emerald-700 focus:outline-2 focus:outline-emerald-500"
                >
                  <Icon d={paths.download} className="h-3.5 w-3.5" />
                  PDF
                </button>
              </div>
            </div>

            {result.offers.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
                <Icon
                  d={paths.alert}
                  className="mx-auto h-8 w-8 text-slate-400"
                />
                <p className="mt-2 text-sm font-semibold text-slate-700">
                  No eligible products found
                </p>
                <p className="mx-auto mt-1 max-w-sm text-xs text-slate-500">
                  {result.totalMatchingType > 0
                    ? "Products matched this loan type but were filtered out by your lender panel. Try enabling more lenders or 'show all lenders'."
                    : "No products in the catalogue beat the current rate for this exact loan type combination."}
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {(showAll ? result.offers : result.offers.slice(0, TOP_N)).map(
                  (offer) => (
                    <OfferCard key={offer.product.productId} offer={offer} />
                  )
                )}
                {result.offers.length > TOP_N && (
                  <button
                    onClick={() => setShowAll((v) => !v)}
                    className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-dashed border-slate-300 bg-slate-50 py-2.5 text-sm font-semibold text-slate-600 transition-colors duration-150 hover:border-emerald-400 hover:text-emerald-700 focus:outline-2 focus:outline-emerald-500"
                  >
                    <Icon
                      d={paths.chevronDown}
                      className={`h-4 w-4 transition-transform duration-200 ${showAll ? "rotate-180" : ""}`}
                    />
                    {showAll
                      ? "Show Top 5 only"
                      : `Show all ${result.offers.length} options (${result.offers.length - TOP_N} more)`}
                  </button>
                )}
              </div>
            )}

            <p className="mt-4 text-center text-[11px] text-slate-400">
              Information only — not financial advice. Rates from curated product
              database (effective 1 Jun 2026). Clawback estimated pro-rata over a
              24-month window from upfront commission.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
