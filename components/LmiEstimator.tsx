"use client";

import { useMemo, useState } from "react";
import {
  AuState,
  LoanTermBand,
  Occupancy,
  STAMP_DUTY,
  calcLmi,
} from "@/lib/lmi";
import { fmtCurrency } from "@/lib/engine";
import { Icon, paths } from "./icons";

const STATES = Object.keys(STAMP_DUTY) as AuState[];

function CurrencyInput({
  id,
  label,
  value,
  onChange,
}: {
  id: string;
  label: string;
  value: number;
  onChange: (n: number) => void;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-xs font-semibold text-slate-600">
        {label}
      </label>
      <div className="relative">
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-400">
          $
        </span>
        <input
          id={id}
          type="text"
          inputMode="numeric"
          value={value ? value.toLocaleString("en-AU") : ""}
          onChange={(e) => {
            const n = parseInt(e.target.value.replace(/[^0-9]/g, ""), 10);
            onChange(Number.isNaN(n) ? 0 : n);
          }}
          className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-7 pr-3 text-sm font-medium text-slate-900 transition-colors duration-150 hover:border-emerald-400 focus:outline-2 focus:outline-emerald-500"
        />
      </div>
    </div>
  );
}

function SegButton<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div>
      <p className="mb-1 text-xs font-semibold text-slate-600">{label}</p>
      <div
        role="group"
        aria-label={label}
        className="flex rounded-lg border border-slate-300 bg-white p-0.5"
      >
        {options.map((o) => (
          <button
            key={o.value}
            onClick={() => onChange(o.value)}
            aria-pressed={value === o.value}
            className={`flex-1 cursor-pointer rounded-md px-2 py-1.5 text-xs font-semibold transition-colors duration-150 focus:outline-2 focus:outline-emerald-500 ${
              value === o.value
                ? "bg-emerald-600 text-white"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function Row({
  label,
  value,
  bold = false,
}: {
  label: string;
  value: string;
  bold?: boolean;
}) {
  return (
    <div className="flex items-center justify-between py-1.5">
      <span className={`text-sm ${bold ? "font-bold text-slate-900" : "text-slate-600"}`}>
        {label}
      </span>
      <span className={`text-sm ${bold ? "font-extrabold text-slate-900" : "font-semibold text-slate-800"}`}>
        {value}
      </span>
    </div>
  );
}

export default function LmiEstimator() {
  const [propertyValue, setPropertyValue] = useState(800_000);
  const [deposit, setDeposit] = useState(80_000);
  const [firstHomeBuyer, setFirstHomeBuyer] = useState(false);
  const [loanTermBand, setLoanTermBand] = useState<LoanTermBand>("up-to-30");
  const [occupancy, setOccupancy] = useState<Occupancy>("owner occupied");
  const [state, setState] = useState<AuState>("NSW");

  const result = useMemo(
    () =>
      calcLmi({
        propertyValue,
        deposit,
        firstHomeBuyer,
        loanTermBand,
        occupancy,
        state,
      }),
    [propertyValue, deposit, firstHomeBuyer, loanTermBand, occupancy, state]
  );

  const lvrPct = Math.min(100, result.lvr);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4">
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900 text-white">
          <Icon d={paths.home} className="h-5 w-5" />
        </span>
        <div>
          <h2 className="text-base font-bold text-slate-900">LMI Fee Estimator</h2>
          <p className="text-xs text-slate-500">
            Lenders Mortgage Insurance premium estimate — modelled on the Helia
            estimator
          </p>
        </div>
      </div>

      <div className="grid gap-5 p-5 lg:grid-cols-2">
        {/* Inputs */}
        <div className="space-y-4">
          <CurrencyInput
            id="lmi-pv"
            label="Estimated property value"
            value={propertyValue}
            onChange={setPropertyValue}
          />
          <CurrencyInput
            id="lmi-dep"
            label="Deposit amount"
            value={deposit}
            onChange={setDeposit}
          />
          <div className="grid grid-cols-2 gap-3">
            <SegButton
              label="First home buyer?"
              value={firstHomeBuyer ? "yes" : "no"}
              onChange={(v) => setFirstHomeBuyer(v === "yes")}
              options={[
                { value: "yes", label: "Yes" },
                { value: "no", label: "No" },
              ]}
            />
            <SegButton
              label="Occupancy"
              value={occupancy}
              onChange={setOccupancy}
              options={[
                { value: "owner occupied", label: "Owner occ." },
                { value: "investment", label: "Investment" },
              ]}
            />
          </div>
          <SegButton
            label="Loan term"
            value={loanTermBand}
            onChange={setLoanTermBand}
            options={[
              { value: "up-to-30", label: "Up to 30 yrs" },
              { value: "31-35", label: "31–35 yrs" },
              { value: "36-40", label: "36–40 yrs" },
            ]}
          />
          <div>
            <label
              htmlFor="lmi-state"
              className="mb-1 block text-xs font-semibold text-slate-600"
            >
              State / territory{" "}
              <span className="font-normal text-slate-400">
                (stamp duty on premium)
              </span>
            </label>
            <div className="relative">
              <select
                id="lmi-state"
                value={state}
                onChange={(e) => setState(e.target.value as AuState)}
                className="w-full cursor-pointer appearance-none rounded-lg border border-slate-300 bg-white py-2 pl-3 pr-9 text-sm font-medium text-slate-800 transition-colors duration-150 hover:border-emerald-400 focus:outline-2 focus:outline-emerald-500"
              >
                {STATES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                    {STAMP_DUTY[s] > 0 ? ` — ${STAMP_DUTY[s]}% duty` : " — no duty"}
                  </option>
                ))}
              </select>
              <Icon
                d={paths.chevronDown}
                className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              />
            </div>
          </div>
        </div>

        {/* Results */}
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
          <Row label="Loan amount" value={fmtCurrency(result.loanAmount)} />
          <div className="py-1.5">
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-600">Loan to value ratio</span>
              <span
                className={`text-sm font-extrabold ${
                  result.lvr > 95
                    ? "text-rose-600"
                    : result.lvr > 80
                      ? "text-amber-600"
                      : "text-emerald-600"
                }`}
              >
                {result.lvr.toFixed(1)}%
              </span>
            </div>
            <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-200">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  result.lvr > 95
                    ? "bg-rose-500"
                    : result.lvr > 80
                      ? "bg-amber-500"
                      : "bg-emerald-500"
                }`}
                style={{ width: `${lvrPct}%` }}
              />
            </div>
            <p className="mt-1 text-[11px] text-slate-400">
              LMI applies above 80% LVR · unavailable above 95%
            </p>
          </div>

          {result.status === "ok" && (
            <>
              <div className="mt-2 border-t border-slate-200 pt-2">
                <Row
                  label={`Base premium rate (${result.baseRate!.toFixed(3)}%${
                    result.loadings!.length > 0
                      ? ` → ${result.adjustedRate!.toFixed(3)}% adj.`
                      : ""
                  })`}
                  value={fmtCurrency(result.premiumExGst!)}
                />
                {result.loadings!.map((l) => (
                  <p key={l.label} className="text-[11px] text-slate-400">
                    · {l.label}: ×{l.factor.toFixed(2)}
                  </p>
                ))}
                <Row label="GST (10%)" value={fmtCurrency(result.gst!)} />
                <Row
                  label={`Stamp duty (${state} · ${result.stampDutyRate}%)`}
                  value={fmtCurrency(result.stampDuty!)}
                />
              </div>
              <div className="mt-2 rounded-lg bg-slate-900 px-4 py-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-white">
                    Estimated upfront LMI premium
                  </span>
                  <span className="text-lg font-extrabold text-emerald-400">
                    {fmtCurrency(result.totalPremium!)}
                  </span>
                </div>
                <div className="mt-1 flex items-center justify-between">
                  <span className="text-xs text-slate-300">
                    or monthly premium option (indicative)
                  </span>
                  <span className="text-sm font-bold text-slate-100">
                    {fmtCurrency(result.monthlyEstimate!)}/mo
                  </span>
                </div>
              </div>
              <p className="mt-2 text-[11px] text-slate-400">
                Premium can usually be capitalised onto the loan. Indication only
                — actual premium depends on insurer assessment.
              </p>
            </>
          )}

          {result.status === "no-lmi" && (
            <div className="mt-3 flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3">
              <Icon d={paths.check} className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <p className="text-sm font-medium text-emerald-800">{result.message}</p>
            </div>
          )}

          {result.status === "unavailable" && (
            <div className="mt-3 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3">
              <Icon d={paths.alert} className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <p className="text-sm font-medium text-amber-800">{result.message}</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
