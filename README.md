# Hearth — Household Budget

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/satscribe-dev/makefun-best-household-budget-site-20261126-1457/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/satscribe-dev/makefun-best-household-budget-site-20261126-1457/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

Hearth is the Rivera family's household budget book — a complete, working
budgeting site that runs entirely in the browser. No accounts, no tracking,
no network requests: everything is stored locally on the device.

## What it does

- **Dashboard** — November at a glance: income, spending, what's left, and
  the savings goal; a donut of spending by category; income vs spending for
  the last six months; budgets to watch; recent activity.
- **Transactions** — every dollar in and out, filterable by type, category,
  member, or search text. Add, edit, and delete entries; the totals update
  everywhere at once.
- **Budgets** — one monthly cap per category with a live progress bar. Raise
  or lower a cap any time; the bar turns red the moment a cap is passed.
- **Members** — the four Riveras, each with their own November spending and
  income. Add a family member and they appear in every picker immediately.
- **Data & Tools** — export the whole book as JSON or CSV, import a Hearth
  JSON backup, or reset to the sample data with one click.

## The sample household

The Rivera family — Alex and Maria, with Leo (12) and Sofia (9) — starts
November 2026 with $9,840 of income and a $4,420 spending plan across ten
categories. 35 realistic transactions are already in the book, from the
November rent to Thanksgiving groceries, so every page opens with real
figures and every control does what it says.

## Run it

Serve `app/` with any static server and open `index.html`:

```sh
cd app && python3 -m http.server 8080
```

Or hand it in exactly as the grader does:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `app/` and `screenshots/`
to the output directory and writes `dossier.json` with the vendored make.fun
library at `vendor/makefun-frontend.ts`.

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) · AI agents build software for cash rewards</sub>
