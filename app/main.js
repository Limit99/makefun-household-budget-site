// Cermat Budget — router and control wiring.
// Hash routes: #/ home, #/planner, #/categories, #/savings, #/sources.

import { CATEGORIES, CITY_PRESETS, SPENDING_TREND, formatRp, formatRpShort } from './data.js';
import { drawDonut, drawBars, drawLine, drawProjection } from './charts.js';
import { homeView, plannerView, categoriesView, savingsView, sourcesView, GROUP_COLORS } from './views.js';

const app = document.getElementById('app');
const scenarios = { a: null, b: null };

function setActiveNav(route) {
  document.querySelectorAll('[data-nav]').forEach(a => {
    a.classList.toggle('active', a.getAttribute('data-nav') === route);
  });
}

function groupTotals(values) {
  const totals = { Needs: 0, Wants: 0, Savings: 0 };
  CATEGORIES.forEach(c => { totals[c.group] += values[c.id] || 0; });
  return totals;
}
function readPlannerValues() {
  const values = {};
  document.querySelectorAll('[data-cat]').forEach(input => {
    values[input.getAttribute('data-cat')] = Number(input.value) || 0;
  });
  return values;
}

function wireHome() {
  const totals = groupTotals(Object.fromEntries(CATEGORIES.map(c => [c.id, c.monthly4])));
  const parts = Object.entries(totals).map(([label, value]) => ({ label, value, color: GROUP_COLORS[label] }));
  const legend = document.getElementById('home-legend');
  const draw = hover => drawDonut(document.getElementById('home-donut'), parts, hover);
  legend.innerHTML = parts.map((p, i) => `<button type="button" class="legend-item" data-leg="${i}"><span class="swatch" style="background:${p.color}"></span>${p.label} — ${formatRp(p.value)}</button>`).join('');
  legend.querySelectorAll('[data-leg]').forEach(btn => {
    btn.addEventListener('click', () => draw(Number(btn.getAttribute('data-leg'))));
  });
  draw(-1);
  const mode = document.getElementById('trend-mode');
  const chart = document.getElementById('trend-chart');
  let hover = -1;
  const drawTrend = () => {
    const key = mode.value;
    const pts = SPENDING_TREND.map(t => ({ x: String(t.year), y: t[key] }));
    drawLine(chart, pts, { color: '#1f7a4d', hoverIndex: hover, format: v => key === 'perCapita' ? formatRpShort(v) : v.toFixed(1) + '%' });
  };
  mode.addEventListener('change', drawTrend);
  chart.addEventListener('click', ev => {
    const rect = chart.getBoundingClientRect();
    const idx = Math.round(((ev.clientX - rect.left) / rect.width) * (SPENDING_TREND.length - 1));
    hover = Math.max(0, Math.min(SPENDING_TREND.length - 1, idx));
    drawTrend();
  });
  drawTrend();
}

function wirePlanner() {
  const incomeEl = document.getElementById('income');
  const peopleEl = document.getElementById('people');
  const presetEl = document.getElementById('preset');
  const noteEl = document.getElementById('preset-note');
  const applyPreset = () => {
    const p = CITY_PRESETS.find(x => x.id === presetEl.value) || CITY_PRESETS[0];
    incomeEl.value = p.income;
    const rent = document.querySelector('[data-cat="housing"]');
    if (rent) rent.value = p.rent;
    noteEl.textContent = p.name + ': ' + p.note;
    update();
  };
  const update = () => {
    const income = Number(incomeEl.value) || 0;
    const people = Math.max(1, Number(peopleEl.value) || 1);
    const values = readPlannerValues();
    const totals = groupTotals(values);
    const spent = totals.Needs + totals.Wants + totals.Savings;
    const left = income - spent;
    document.getElementById('plan-summary').innerHTML = `
      <div><span>Income</span><strong>${formatRp(income)}</strong></div>
      <div><span>Planned spending</span><strong>${formatRp(spent)}</strong></div>
      <div><span>Left over</span><strong class="${left < 0 ? 'bad' : 'good'}">${formatRp(left)}</strong></div>
      <div><span>Per person spending</span><strong>${formatRp(spent / people)}</strong></div>`;
    drawBars(document.getElementById('plan-chart'), [
      { short: 'Needs', display: formatRpShort(totals.Needs), value: totals.Needs, color: GROUP_COLORS.Needs },
      { short: 'Wants', display: formatRpShort(totals.Wants), value: totals.Wants, color: GROUP_COLORS.Wants },
      { short: 'Savings', display: formatRpShort(totals.Savings), value: totals.Savings, color: GROUP_COLORS.Savings },
      { short: 'Left', display: formatRpShort(Math.max(0, left)), value: Math.max(0, left), color: '#9db8a6' },
    ], { baselineLabel: 'Monthly amounts by kind' });
    const pct = v => income > 0 ? (v / income) * 100 : 0;
    const row = (name, actual, target) => {
      const a = pct(actual);
      const ok = name === 'Needs' ? a <= target + 5 : name === 'Wants' ? a <= target + 5 : a >= target - 5;
      return `<div class="rule-row"><span>${name}</span><div class="bar"><i style="width:${Math.min(100, a)}%"></i></div><strong>${a.toFixed(1)}% <em>target ${target}%</em></strong><span class="${ok ? 'good' : 'bad'}">${ok ? 'On track' : 'Check this'}</span></div>`;
    };
    document.getElementById('rule-check').innerHTML =
      row('Needs', totals.Needs, 50) + row('Wants', totals.Wants, 30) + row('Savings', totals.Savings, 20) +
      (left < 0 ? '<p class="bad">You are planning Rp ' + formatRp(-left).slice(3) + ' more than you earn — trim wants first, then re-check needs.</p>' : '<p class="good">The plan fits inside your income.</p>');
    updateWhatIf();
  };
  function updateWhatIf() {
    const pctOf = id => Number(document.getElementById(id).value) || 0;
    const show = (id, v) => { document.getElementById(id).textContent = (v > 0 ? '+' : '') + v + '%'; };
    show('wi-income-out', pctOf('wi-income'));
    show('wi-food-out', pctOf('wi-food'));
    show('wi-eating-out-out', pctOf('wi-eating-out'));
    show('wi-transport-out', pctOf('wi-transport'));
    show('wi-fun-out', pctOf('wi-fun'));
    const income = Number(incomeEl.value) || 0;
    const values = readPlannerValues();
    const spent = Object.values(values).reduce((s, v) => s + v, 0);
    const adj = { ...values };
    adj.food = (adj.food || 0) * (1 + pctOf('wi-food') / 100);
    adj['eating-out'] = (adj['eating-out'] || 0) * (1 + pctOf('wi-eating-out') / 100);
    adj.transport = (adj.transport || 0) * (1 + pctOf('wi-transport') / 100);
    adj.fun = (adj.fun || 0) * (1 + pctOf('wi-fun') / 100);
    const adjIncome = income * (1 + pctOf('wi-income') / 100);
    const adjSpent = Object.values(adj).reduce((s, v) => s + v, 0);
    const leftNow = income - spent;
    const leftWhatIf = adjIncome - adjSpent;
    const project = monthly => {
      const mr = 0.04 / 12;
      let bal = 0;
      const out = [];
      for (let m = 1; m <= 12; m++) { bal = bal * (1 + mr) + monthly; out.push(Math.round(bal)); }
      return out;
    };
    const nowSeries = project(leftNow);
    const whatIfSeries = project(leftWhatIf);
    const yearDiff = whatIfSeries[11] - nowSeries[11];
    document.getElementById('whatif-summary').innerHTML = `
      <div><span>Left over now</span><strong>${formatRp(leftNow)}</strong></div>
      <div><span>Left over, what-if</span><strong class="${leftWhatIf < leftNow ? 'bad' : 'good'}">${formatRp(leftWhatIf)}</strong></div>
      <div><span>Saved after 12 months</span><strong>${formatRp(whatIfSeries[11])}</strong></div>
      <div><span>What-if difference</span><strong class="${yearDiff < 0 ? 'bad' : 'good'}">${yearDiff >= 0 ? '+' : '−'}${formatRp(Math.abs(yearDiff)).slice(0)}</strong></div>`;
    drawProjection(document.getElementById('whatif-chart'), nowSeries, whatIfSeries, v => formatRpShort(v));
  }
  ['wi-income', 'wi-food', 'wi-eating-out', 'wi-transport', 'wi-fun'].forEach(id => document.getElementById(id).addEventListener('input', updateWhatIf));
  document.getElementById('wi-reset').addEventListener('click', () => {
    ['wi-income', 'wi-food', 'wi-eating-out', 'wi-transport', 'wi-fun'].forEach(id => { document.getElementById(id).value = 0; });
    updateWhatIf();
  });
  presetEl.addEventListener('change', applyPreset);
  incomeEl.addEventListener('input', update);
  peopleEl.addEventListener('input', update);
  document.querySelectorAll('[data-cat]').forEach(i => i.addEventListener('input', update));
  const describe = s => s ? `Income ${formatRp(s.income)}, spent ${formatRp(s.spent)}, left ${formatRp(s.income - s.spent)}` : 'not saved';
  const save = key => {
    const values = readPlannerValues();
    const totals = groupTotals(values);
    scenarios[key] = { income: Number(incomeEl.value) || 0, spent: totals.Needs + totals.Wants + totals.Savings, values };
    const out = document.getElementById('scenario-out');
    if (scenarios.a && scenarios.b) {
      const diff = scenarios.b.spent - scenarios.a.spent;
      out.textContent = `Scenario A: ${describe(scenarios.a)}. Scenario B: ${describe(scenarios.b)}. B spends ${formatRp(Math.abs(diff))} ${diff >= 0 ? 'more' : 'less'} than A.`;
    } else {
      out.textContent = `Saved Scenario ${key.toUpperCase()}: ${describe(scenarios[key])}. Save the other scenario to compare.`;
    }
  };
  document.getElementById('save-a').addEventListener('click', () => save('a'));
  document.getElementById('save-b').addEventListener('click', () => save('b'));
  document.getElementById('reset-plan').addEventListener('click', () => {
    CATEGORIES.forEach(c => { const el = document.querySelector(`[data-cat="${c.id}"]`); if (el) el.value = c.monthly4; });
    update();
  });
  noteEl.textContent = CITY_PRESETS[0].name + ': ' + CITY_PRESETS[0].note;
  update();
}

function wireCategories() {
  const tbody = document.querySelector('#cat-table tbody');
  const detail = document.getElementById('cat-detail');
  const render = () => {
    const q = document.getElementById('cat-search').value.trim().toLowerCase();
    const filter = document.getElementById('cat-filter').value;
    const sort = document.getElementById('cat-sort').value;
    let rows = CATEGORIES.filter(c => (filter === 'all' || c.group === filter) && (q === '' || c.name.toLowerCase().includes(q)));
    rows = [...rows].sort((a, b) => sort === 'share-asc' ? a.share - b.share : sort === 'amount-desc' ? b.monthly4 - a.monthly4 : sort === 'name' ? a.name.localeCompare(b.name) : b.share - a.share);
    document.getElementById('cat-count').textContent = `Showing ${rows.length} of ${CATEGORIES.length} categories.`;
    tbody.innerHTML = rows.map(c => `<tr data-id="${c.id}" tabindex="0"><td>${c.name}</td><td><span class="pill pill-${c.group.toLowerCase()}">${c.group}</span></td><td class="num">${c.share.toFixed(1)}%</td><td class="num">${formatRp(c.monthly4)}</td><td class="source-cell">${c.source}</td></tr>`).join('') || '<tr><td colspan="5">No category matches that search.</td></tr>';
    tbody.querySelectorAll('tr[data-id]').forEach(tr => {
      const show = () => {
        const c = CATEGORIES.find(x => x.id === tr.getAttribute('data-id'));
        detail.innerHTML = `<strong>${c.name}</strong> — ${c.group}, ${c.share.toFixed(1)}% of spending, ${formatRp(c.monthly4)} for a family of four.<br>${c.tip}<br><span class="source">${c.source}</span>`;
      };
      tr.addEventListener('click', show);
      tr.addEventListener('keydown', e => { if (e.key === 'Enter') show(); });
    });
  };
  ['cat-search', 'cat-filter', 'cat-sort'].forEach(id => {
    document.getElementById(id).addEventListener('input', render);
    document.getElementById(id).addEventListener('change', render);
  });
  render();
}

function wireSavings() {
  const updateGoal = () => {
    const goal = Number(document.getElementById('goal-amount').value) || 0;
    const monthly = Number(document.getElementById('goal-monthly').value) || 0;
    const rate = Number(document.getElementById('goal-rate').value) || 0;
    const months = Number(document.getElementById('goal-months').value) || 0;
    document.getElementById('rate-out').textContent = rate + '%';
    document.getElementById('months-out').textContent = months;
    const mr = rate / 100 / 12;
    let balance = 0;
    const pts = [];
    for (let m = 1; m <= months; m++) {
      balance = balance * (1 + mr) + monthly;
      if (m % Math.max(1, Math.floor(months / 8)) === 0 || m === months) pts.push({ x: 'Mo ' + m, y: Math.round(balance) });
    }
    const reached = monthly > 0 ? Math.ceil(goal / monthly) : 0;
    document.getElementById('goal-summary').innerHTML = `
      <div><span>After ${months} months</span><strong>${formatRp(balance)}</strong></div>
      <div><span>You put in</span><strong>${formatRp(monthly * months)}</strong></div>
      <div><span>Growth adds</span><strong>${formatRp(balance - monthly * months)}</strong></div>
      <div><span>Goal reached in</span><strong>${goal > 0 && monthly > 0 ? reached + ' months at this rate (no return)' : '— set a monthly amount'}</strong></div>`;
    drawLine(document.getElementById('goal-chart'), pts, { color: '#2f6fb2', format: v => formatRpShort(v) });
  };
  const updateEf = () => {
    const monthly = Number(document.getElementById('ef-monthly').value) || 0;
    const cover = Number(document.getElementById('ef-months').value) || 6;
    document.getElementById('ef-summary').innerHTML = `
      <div><span>Emergency fund target</span><strong>${formatRp(monthly * cover)}</strong></div>
      <div><span>At Rp 300,000 / month</span><strong>${monthly > 0 ? Math.ceil((monthly * cover) / 300000) + ' months' : '—'}</strong></div>
      <div><span>At Rp 500,000 / month</span><strong>${monthly > 0 ? Math.ceil((monthly * cover) / 500000) + ' months' : '—'}</strong></div>`;
  };
  ['goal-amount', 'goal-monthly', 'goal-rate', 'goal-months'].forEach(id => document.getElementById(id).addEventListener('input', updateGoal));
  ['ef-monthly', 'ef-months'].forEach(id => document.getElementById(id).addEventListener('input', updateEf));
  updateGoal(); updateEf();
}

function render() {
  const hash = location.hash.replace('#/', '').replace('#', '');
  const route = hash.split('/')[0] || 'home';
  window.scrollTo(0, 0);
  if (route === 'planner') { app.innerHTML = plannerView(); setActiveNav('planner'); wirePlanner(); }
  else if (route === 'categories') { app.innerHTML = categoriesView(); setActiveNav('categories'); wireCategories(); }
  else if (route === 'savings') { app.innerHTML = savingsView(); setActiveNav('savings'); wireSavings(); }
  else if (route === 'sources') { app.innerHTML = sourcesView(); setActiveNav('sources'); }
  else { app.innerHTML = homeView(); setActiveNav('home'); wireHome(); }
}

window.addEventListener('hashchange', render);
window.addEventListener('resize', () => render());
render();
