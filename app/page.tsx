import LmiEstimator from "@/components/LmiEstimator";
import LoanComparisonWidget from "@/components/LoanComparisonWidget";
import { Icon, paths } from "@/components/icons";

const NAV = [
  { label: "Dashboard", icon: paths.home, active: false },
  { label: "Clients", icon: paths.users, active: false },
  { label: "Loan Comparison", icon: paths.trendingDown, active: true },
  { label: "Reports", icon: paths.chart, active: false },
  { label: "Settings", icon: paths.settings, active: false },
];

export default function Page() {
  return (
    <div className="flex min-h-screen">
      {/* Mock C360 sidebar — for context only; the widget is what ships */}
      <aside className="hidden w-56 shrink-0 flex-col border-r border-slate-200 bg-white lg:flex">
        <div className="flex items-center gap-2 px-5 py-5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-sm font-extrabold text-white">
            C
          </span>
          <span className="text-sm font-extrabold tracking-tight text-slate-900">
            Connect<span className="text-emerald-600">360</span>
          </span>
        </div>
        <nav className="flex-1 space-y-1 px-3">
          {NAV.map((item) => (
            <a
              key={item.label}
              href="#"
              className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-150 ${
                item.active
                  ? "bg-emerald-50 text-emerald-700"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <Icon d={item.icon} className="h-4 w-4" />
              {item.label}
            </a>
          ))}
        </nav>
        <p className="px-5 py-4 text-[11px] text-slate-400">
          Effi · C360 iFrame mock
        </p>
      </aside>

      <div className="min-w-0 flex-1">
        {/* Topbar */}
        <header className="flex items-center justify-between border-b border-slate-200 bg-white px-5 py-3.5">
          <div>
            <h1 className="text-sm font-bold text-slate-900">Loan Comparison Tool</h1>
            <p className="text-xs text-slate-500">
              Prototype — embedded widget for the C360 broker dashboard
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-700 sm:inline">
              PROTOTYPE · dummy data
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-600 text-xs font-bold text-white">
              AB
            </span>
          </div>
        </header>

        <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6">
          <LoanComparisonWidget />

          <div className="mt-6">
            <LmiEstimator />
          </div>

          <p className="mt-4 text-center text-xs text-slate-400">
            Based on the Loan Comparison &amp; Refinancing Recommendation Tool
            solution document — matching engine, weighted scoring (rate 40% ·
            comparison 25% · fees 15% · upfront 10% · features 10%), clawback
            break-even, and broker lender panel filter.
          </p>
        </main>
      </div>
    </div>
  );
}
