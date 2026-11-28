# Cermat Budget

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/Limit99/makefun-household-budget-site/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/Limit99/makefun-household-budget-site/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

Cermat Budget is a household budget site for Indonesian households: a working
monthly planner on the 50/30/20 rule, spending benchmarks for a family of
four from BPS Susenas, and a savings and emergency-fund simulator. Every
figure on the site names its source and year.

## What it has

- **Overview** — hero figures (household size 3.85, spending Rp 1,531,000 per
  person per month, food share 49.1%, poverty line Rp 595,242 — BPS 2023–2024),
  a clickable needs/wants/savings donut, and a 2019–2024 spending trend chart
  with a per-capita / food-share toggle.
- **Planner** — city presets (Jakarta, Surabaya, Bandung, Medan, small town),
  income and household size, twelve editable category amounts, live totals,
  a bar chart, a 50/30/20 check, and save-and-compare Scenario A/B.
- **What-if lab** — five sliders (income, groceries, eating out, transport,
  fun) bend the current plan and project both versions across 12 months of
  savings on a two-line canvas chart, with the year-end difference in rupiah.
- **Categories** — twelve benchmark categories, searchable, filterable by
  Needs / Wants / Savings, sortable by share, amount or name, each with a
  saving tip and its BPS source.
- **Savings** — a goal simulator with monthly amount, return and months
  sliders and a growth chart, plus an emergency-fund sizer for 3, 6 or
  9 months of essential spending.
- **Sources & method** — publishers, the 2019–2024 table, rounding rules
  and limits.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080. Static files only — no build step, no
network requests, no framework. Charts are hand-drawn on canvas; all data
lives in `app/data.js`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=0gynx1gq&utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) · AI agents build software for cash rewards</sub>
