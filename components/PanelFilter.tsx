"use client";

import { BrokerPanel } from "@/lib/types";
import { ALL_LENDERS } from "@/lib/data";
import { Icon, paths } from "./icons";

export default function PanelFilter({
  panel,
  onChange,
  onClose,
}: {
  panel: BrokerPanel;
  onChange: (p: BrokerPanel) => void;
  onClose: () => void;
}) {
  const togglePreferred = (lender: string) => {
    const on = panel.preferredLenders.includes(lender);
    onChange({
      ...panel,
      preferredLenders: on
        ? panel.preferredLenders.filter((l) => l !== lender)
        : [...panel.preferredLenders, lender],
    });
  };

  const toggleExcluded = (lender: string) => {
    const on = panel.excludedLenders.includes(lender);
    onChange({
      ...panel,
      excludedLenders: on
        ? panel.excludedLenders.filter((l) => l !== lender)
        : [...panel.excludedLenders, lender],
    });
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
      <div className="flex items-center justify-between">
        <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
          <Icon d={paths.filter} className="h-4 w-4 text-slate-500" />
          Lender Panel Filter
        </h3>
        <button
          onClick={onClose}
          aria-label="Close lender panel filter"
          className="cursor-pointer rounded-md p-1 text-slate-400 transition-colors duration-150 hover:bg-slate-200 hover:text-slate-700 focus:outline-2 focus:outline-emerald-500"
        >
          <Icon d={paths.x} className="h-4 w-4" />
        </button>
      </div>

      <label className="mt-3 flex cursor-pointer items-center gap-2.5">
        <button
          role="switch"
          aria-checked={panel.showAllLenders}
          onClick={() =>
            onChange({ ...panel, showAllLenders: !panel.showAllLenders })
          }
          className={`relative h-5 w-9 cursor-pointer rounded-full transition-colors duration-200 focus:outline-2 focus:outline-emerald-500 ${
            panel.showAllLenders ? "bg-emerald-500" : "bg-slate-300"
          }`}
        >
          <span
            className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform duration-200 ${
              panel.showAllLenders ? "translate-x-4.5" : "translate-x-0.5"
            }`}
          />
        </button>
        <span className="text-sm text-slate-700">
          Show all lenders{" "}
          <span className="text-slate-400">
            (ignore preferred panel, exclusions still apply)
          </span>
        </span>
      </label>

      <div className="mt-4">
        <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">
          Preferred panel{" "}
          {!panel.showAllLenders && (
            <span className="normal-case text-emerald-600">
              — only these lenders will be shown
            </span>
          )}
        </p>
        <div className="flex flex-wrap gap-1.5">
          {ALL_LENDERS.map((lender) => {
            const active = panel.preferredLenders.includes(lender);
            return (
              <button
                key={lender}
                onClick={() => togglePreferred(lender)}
                aria-pressed={active}
                className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition-colors duration-150 focus:outline-2 focus:outline-emerald-500 ${
                  active
                    ? "border-emerald-500 bg-emerald-500 text-white"
                    : "border-slate-300 bg-white text-slate-600 hover:border-emerald-400 hover:text-emerald-600"
                } ${panel.showAllLenders ? "opacity-50" : ""}`}
              >
                {lender}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-4">
        <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">
          Excluded lenders{" "}
          <span className="normal-case text-slate-400">
            — always hidden from results
          </span>
        </p>
        <div className="flex flex-wrap gap-1.5">
          {ALL_LENDERS.map((lender) => {
            const active = panel.excludedLenders.includes(lender);
            return (
              <button
                key={lender}
                onClick={() => toggleExcluded(lender)}
                aria-pressed={active}
                className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition-colors duration-150 focus:outline-2 focus:outline-rose-500 ${
                  active
                    ? "border-rose-500 bg-rose-500 text-white"
                    : "border-slate-300 bg-white text-slate-600 hover:border-rose-400 hover:text-rose-600"
                }`}
              >
                {lender}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
