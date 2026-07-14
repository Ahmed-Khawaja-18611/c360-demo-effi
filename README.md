# C360 Loan Comparison Widget — Prototype

Prototype of the **Loan Comparison & Refinancing Recommendation Tool** from the solution document, built as an embeddable widget shown inside a mock Connect360 dashboard shell.

## What it demonstrates

- **Loan matching** — hard filters on `useIntent` + `rateType` + `interestType`, loan amount bounds, LVR check, and "must beat current rate" (solution doc §6.1)
- **Weighted scoring** — rate saving 40%, comparison rate 25%, monthly fee 15%, upfront cost 10%, features 10%, normalised across the eligible pool (§6.2)
- **Clawback calculation** — pro-rata clawback from `clawbackDate` + upfront commission, break-even months, 3-year net benefit, traffic-light flag (§6.3)
- **Broker lender panel filter** — preferred/excluded lenders + "show all" toggle, re-ranks live (§7)
- **Top 5 report** — ranked offer cards with CSV export and print-to-PDF (§8)

All data is dummy: 3 clients / 5 loan splits (mirroring the C360 `loanSplits` shape) and a curated catalogue of 26 lender products (the "Option D hybrid" product database).

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000

## Deploy to Vercel

```bash
npx vercel
```

(or push the `prototype/` folder to a Git repo and import it in the Vercel dashboard — zero config needed).

## Where things live

- `lib/engine.ts` — matching, scoring, clawback maths (the future "Loan Comparison Service")
- `lib/data.ts` — dummy clients, loans, lender product catalogue, default broker panel
- `components/LoanComparisonWidget.tsx` — the widget itself (what would be embedded in the C360 iFrame)
- `app/page.tsx` — mock C360 dashboard shell around the widget
