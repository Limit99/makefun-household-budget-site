// Cermat Budget — every page view as a string builder.
// Views only build HTML; main.js wires the controls after render.

import { HOUSEHOLD_FACTS, CATEGORIES, CITY_PRESETS, SPENDING_TREND, formatRp, formatRpShort } from './data.js';

export const GROUP_COLORS = { Needs: '#1f7a4d', Wants: '#e39a2d', Savings: '#2f6fb2' };

export function homeView() {
  const facts = HOUSEHOLD_FACTS.map(f => `
    <article class="stat-card">
      <p class="stat-label">${f.label}</p>
      <p class="stat-value">${f.value}</p>
      <p class="stat-note">${f.note}</p>
      <p class="source">${f.source}</p>
    </article>`).join('');
  const rows = CATEGORIES.map(c => `
    <tr><td>${c.name}</td><td><span class="pill pill-${c.group.toLowerCase()}">${c.group}</span></td>
    <td class="num">${c.share.toFixed(1)}%</td><td class="num">${formatRp(c.monthly4)}</td></tr>`).join('');
  return `
  <section class="hero">
    <div>
      <p class="eyebrow">For Indonesian households &middot; Real BPS figures</p>
      <h1>Know where the money goes. <span>Keep what matters.</span></h1>
      <p class="lede">Cermat Budget turns published household spending into a working monthly plan:
      a planner built on the 50/30/20 rule, benchmarks for a family of four, and a savings
      simulator — all offline, all with sources.</p>
      <div class="hero-actions">
        <a class="btn btn-primary" href="#/planner">Build my budget</a>
        <a class="btn btn-ghost" href="#/savings">Try the savings simulator</a>
      </div>
      <p class="hero-note">Benchmark below: a 4-person household spending about ${formatRp(7950000)} a month,
      built from BPS Susenas March 2024 spending groups.</p>
    </div>
    <div class="hero-panel">
      <h2>Spending split — family of four</h2>
      <canvas id="home-donut" class="chart chart-donut" height="240" aria-label="Donut chart of needs, wants and savings shares"></canvas>
      <div class="legend" id="home-legend"></div>
      <p class="source">Shares from the category table below · BPS Susenas March 2024; savings guidance OJK 2024</p>
    </div>
  </section>
  <section class="grid grid-stats">${facts}</section>
  <section class="card">
    <div class="card-head">
      <h2>Spending per person is rising, food share is easing</h2>
      <div class="controls">
        <label>Chart <select id="trend-mode"><option value="perCapita">Rp per person / month</option><option value="foodShare">Food share %</option></select></label>
      </div>
    </div>
    <canvas id="trend-chart" class="chart" height="260"></canvas>
    <p class="source">BPS, Susenas March 2019–2024. Hover / tap the chart for a year. Food still takes about half of all spending — the first place a budget can breathe.</p>
  </section>
  <section class="card">
    <h2>What a family of four typically spends</h2>
    <div class="table-wrap"><table class="data-table">
      <thead><tr><th>Category</th><th>Kind</th><th class="num">Share</th><th class="num">Per month</th></tr></thead>
      <tbody>${rows}</tbody></table></div>
    <p><a href="#/categories">See all categories, tips and sorting &rarr;</a></p>
  </section>
  <section class="grid grid-3">
    <article class="card mini"><h3>1 · Start with needs</h3><p>Housing, food at home, transport, utilities, school and health came to about 76% of spending for the benchmark family. If needs pass 50% of income, the planner flags it first.</p></article>
    <article class="card mini"><h3>2 · Give wants a ceiling</h3><p>Eating out, clothing and fun are not banned — they get a number. The 50/30/20 view shows the ceiling next to what you actually spend.</p></article>
    <article class="card mini"><h3>3 · Pay savings first</h3><p>Move savings on payday, not from what is left. The simulator shows how Rp 300,000 a month grows and when an emergency fund is full.</p></article>
  </section>`;
}

export function plannerView() {
  const inputs = CATEGORIES.map(c => `
    <label class="field field-row"><span>${c.name} <em>${c.group}</em></span>
      <input type="number" min="0" step="10000" inputmode="numeric" data-cat="${c.id}" value="${c.monthly4}">
    </label>`).join('');
  const presets = CITY_PRESETS.map(p => `<option value="${p.id}">${p.name} — income ${formatRpShort(p.income)}</option>`).join('');
  return `
  <section class="page-head"><h1>Monthly budget planner</h1>
  <p>Start from a city preset or type your own income. Every number updates the totals, the 50/30/20 check and the chart — nothing is sent anywhere.</p></section>
  <div class="layout-2">
    <section class="card">
      <h2>Your household</h2>
      <label class="field"><span>City preset</span><select id="preset">${presets}</select></label>
      <p class="source" id="preset-note"></p>
      <label class="field"><span>Take-home income / month (Rp)</span><input id="income" type="number" min="0" step="50000" value="9500000"></label>
      <label class="field"><span>People in household</span><input id="people" type="number" min="1" max="12" value="4"></label>
      <h3>Spending by category (Rp / month)</h3>
      ${inputs}
      <div class="hero-actions">
        <button class="btn btn-primary" id="save-a" type="button">Save as Scenario A</button>
        <button class="btn btn-ghost" id="save-b" type="button">Save as Scenario B</button>
        <button class="btn btn-ghost" id="reset-plan" type="button">Reset to benchmark</button>
      </div>
      <p id="scenario-out" class="result-line">No scenarios saved yet. Save A, change some numbers, save B, and compare them here.</p>
    </section>
    <section class="card sticky">
      <h2>Your month at a glance</h2>
      <div class="summary" id="plan-summary"></div>
      <canvas id="plan-chart" class="chart" height="240"></canvas>
      <h3>50 / 30 / 20 check</h3>
      <div id="rule-check"></div>
      <p class="source">Rule of thumb popularised by Elizabeth Warren, All Your Worth (2005): 50% needs, 30% wants, 20% savings &amp; debt. Benchmark shares: BPS Susenas March 2024.</p>
    </section>
  </div>
  <section class="card whatif-card">
    <h2>What-if lab — bend this month, see the whole year</h2>
    <p>Most budget sites stop at this month. Drag the sliders and watch what a raise, a leaner grocery run or one less food-delivery habit does to your savings over the next 12 months — projected live from the plan above, at a 4% yearly return.</p>
    <div class="layout-2">
      <div>
        <label class="field"><span>Income change <output id="wi-income-out">0%</output></span><input id="wi-income" type="range" min="-30" max="50" step="5" value="0"></label>
        <label class="field"><span>Groceries &amp; food at home <output id="wi-food-out">0%</output></span><input id="wi-food" type="range" min="-50" max="50" step="5" value="0"></label>
        <label class="field"><span>Eating out &amp; food delivery <output id="wi-eating-out-out">0%</output></span><input id="wi-eating-out" type="range" min="-100" max="50" step="5" value="0"></label>
        <label class="field"><span>Transport &amp; fuel <output id="wi-transport-out">0%</output></span><input id="wi-transport" type="range" min="-50" max="50" step="5" value="0"></label>
        <label class="field"><span>Entertainment &amp; fun <output id="wi-fun-out">0%</output></span><input id="wi-fun" type="range" min="-100" max="50" step="5" value="0"></label>
        <button class="btn btn-ghost" id="wi-reset" type="button">Reset what-if</button>
      </div>
      <div>
        <div class="summary" id="whatif-summary"></div>
        <canvas id="whatif-chart" class="chart" height="250" aria-label="Twelve month savings projection, current plan versus what-if"></canvas>
        <p class="source">Projection: each month's leftover (income minus planned spending, including your savings line) is set aside and grows at 4% a year, compounded monthly — an assumption, not a promise (deposit range LPS 2024).</p>
      </div>
    </div>
  </section>`;
}

export function categoriesView() {
  return `
  <section class="page-head"><h1>Categories &amp; benchmarks</h1>
  <p>Twelve lines that cover a real Indonesian household month. Search them, filter by kind, and sort by share or amount. Click a row for a saving tip.</p></section>
  <section class="card">
    <div class="controls controls-wide">
      <label>Search <input id="cat-search" type="search" placeholder="try: food, school, data…"></label>
      <label>Kind <select id="cat-filter"><option value="all">All kinds</option><option>Needs</option><option>Wants</option><option>Savings</option></select></label>
      <label>Sort <select id="cat-sort"><option value="share-desc">Share, high first</option><option value="share-asc">Share, low first</option><option value="amount-desc">Amount, high first</option><option value="name">Name A–Z</option></select></label>
    </div>
    <p id="cat-count" class="result-line"></p>
    <div class="table-wrap"><table class="data-table" id="cat-table">
      <thead><tr><th>Category</th><th>Kind</th><th class="num">Share</th><th class="num">Family of 4 / month</th><th>Source</th></tr></thead>
      <tbody></tbody></table></div>
    <div id="cat-detail" class="detail-box">Select a category row to see its saving tip.</div>
  </section>`;
}

export function savingsView() {
  return `
  <section class="page-head"><h1>Savings &amp; emergency fund</h1>
  <p>Two tools: grow a goal month by month, and size an emergency fund from your own essential spending.</p></section>
  <div class="layout-2">
    <section class="card">
      <h2>Goal simulator</h2>
      <label class="field"><span>Goal amount (Rp)</span><input id="goal-amount" type="number" min="0" step="100000" value="10000000"></label>
      <label class="field"><span>Saved each month (Rp)</span><input id="goal-monthly" type="number" min="0" step="25000" value="500000"></label>
      <label class="field"><span>Yearly return (%) <output id="rate-out">4%</output></span><input id="goal-rate" type="range" min="0" max="10" step="0.5" value="4"></label>
      <label class="field"><span>Months <output id="months-out">24</output></span><input id="goal-months" type="range" min="3" max="60" step="1" value="24"></label>
      <div class="summary" id="goal-summary"></div>
      <canvas id="goal-chart" class="chart" height="250"></canvas>
      <p class="source">Return is an assumption you set, not a promise. Deposits in Indonesia commonly paid about 3–5% a year in 2024 (LPS rate guidance, 2024); e-wallets and cash pay 0%.</p>
    </section>
    <section class="card">
      <h2>Emergency fund size</h2>
      <label class="field"><span>Essential spending / month (Rp)</span><input id="ef-monthly" type="number" min="0" step="50000" value="4200000"></label>
      <label class="field"><span>Coverage</span><select id="ef-months"><option value="3">3 months — single, stable job</option><option value="6" selected>6 months — family / one income</option><option value="9">9 months — freelance / variable income</option></select></label>
      <div class="summary" id="ef-summary"></div>
      <h3>A starter month that funds it</h3>
      <p>From the benchmark family: trim eating out by Rp 150,000, transport by Rp 80,000 and entertainment by Rp 70,000, and the freed Rp 300,000 a month fills a 3-month fund of Rp 12,600,000 in about 42 months — faster with a THR bonus month added each year.</p>
      <p class="source">Coverage guidance: OJK financial planning guidance, 2024. THR (holiday allowance) is one month of salary for employees with 12 months of service — Ministry of Manpower Regulation 6/2016.</p>
      <p><a class="btn btn-primary" href="#/planner">Put it in my planner</a></p>
    </section>
  </div>`;
}

export function sourcesView() {
  const trend = SPENDING_TREND.map(t => `<tr><td>${t.year}</td><td class="num">${formatRp(t.perCapita)}</td><td class="num">${t.foodShare.toFixed(1)}%</td></tr>`).join('');
  return `
  <section class="page-head"><h1>Sources &amp; method</h1>
  <p>Every figure on this site comes from a published source named beside it. This page collects them in one place.</p></section>
  <section class="card"><h2>Publishers</h2>
    <ul class="source-list">
      <li><strong>BPS — Statistics Indonesia.</strong> Susenas (National Socio-Economic Survey) March 2023 and March 2024 for household size and spending; poverty release September 2024; Sakernas August 2024 for wages; inflation release December 2024.</li>
      <li><strong>DKI Jakarta and provincial governments.</strong> Governor decrees setting 2025 provincial and city minimum wages, published late 2024.</li>
      <li><strong>OJK — Financial Services Authority.</strong> Financial literacy and emergency-fund guidance, 2024.</li>
      <li><strong>LPS — Deposit Insurance Corporation.</strong> Deposit rate guidance for 2024, used only as a range in the simulator.</li>
      <li><strong>Ministry of Manpower.</strong> Regulation 6/2016 on THR holiday allowance.</li>
      <li><strong>Warren &amp; Tyagi, All Your Worth (2005).</strong> Origin of the 50/30/20 rule of thumb.</li>
    </ul>
    <h2>Spending per person, 2019–2024</h2>
    <div class="table-wrap"><table class="data-table"><thead><tr><th>Year</th><th class="num">Rp per person / month</th><th class="num">Food share</th></tr></thead><tbody>${trend}</tbody></table></div>
    <h2>Method &amp; limits</h2>
    <p>The benchmark month totals Rp 7,950,000 for a family of four. Its twelve amounts are rounded to the nearest Rp 5,000 and grouped following the Susenas March 2024 expenditure groups (food at home is the largest single group in Susenas, and food in total is about half of household spending); each row's share is that amount's share of the Rp 7,950,000 total, rounded to one decimal. City presets are household incomes — often two earners — set near each city's 2025 minimum wage, not averages for every job. The site is a planning aid, not financial advice, and it is not affiliated with BPS, OJK or any government body.</p>
  </section>`;
}
