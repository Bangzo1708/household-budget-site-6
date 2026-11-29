// HomeLedger views: pure render functions that turn state into HTML.
// app.js wires the buttons; nothing here touches the network or the DOM
// except through the strings it returns.

import {
  CATEGORIES, categoryById, monthTotals, budgetStatus, money, money0,
  monthLabel, fmtDate, MONTHS,
} from './data.js';

export function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function catDot(catId) {
  const c = categoryById(catId);
  return `<span class="dot" style="background:${c.color}"></span>`;
}

function txRow(t) {
  const c = categoryById(t.cat);
  const sign = t.kind === 'income' ? '+' : '−';
  const cls = t.kind === 'income' ? 'amt in' : 'amt out';
  return `<tr>
    <td class="d">${fmtDate(t.date)}</td>
    <td>${esc(t.desc)}</td>
    <td><span class="chip">${catDot(t.cat)}${t.kind === 'income' ? esc(t.src || 'Income') : esc(c.name)}</span></td>
    <td class="${cls}">${sign}${money(t.amount)}</td>
    <td class="rowbtns">
      <button class="mini" data-edit-tx="${t.id}" type="button">Edit</button>
      <button class="mini danger" data-del-tx="${t.id}" type="button">Delete</button>
    </td>
  </tr>`;
}

function budgetBar(row) {
  const pct = Math.min(100, row.pct);
  const over = row.spent > row.budget;
  const left = row.budget - row.spent;
  return `<div class="brow">
    <div class="bhead"><span>${catDot(row.id)}${esc(row.name)}</span>
      <span class="bnum">${money0(row.spent)} <em>of ${money0(row.budget)}</em></span></div>
    <div class="bar"><i style="width:${pct}%;background:${over ? '#dc2626' : row.color}"></i></div>
    <div class="bsub">${over
      ? `<b class="over">$${Math.round(row.spent - row.budget)} over budget</b>`
      : `${money0(left)} left · ${Math.round(row.pct)}% used`}</div>
  </div>`;
}

export function dashboardHTML(state) {
  const t = monthTotals(state, state.month);
  const budgets = budgetStatus(state, state.month);
  const spent = t.spent;
  const savedPct = t.income > 0 ? Math.max(0, ((t.income - t.spent) / t.income) * 100) : 0;
  const recent = [...monthTxSorted(state)].slice(0, 7);
  const donutSlices = budgets
    .filter((b) => b.spent > 0)
    .sort((a, b) => b.spent - a.spent)
    .map((b) => ({ label: b.name, value: b.spent, color: b.color }));
  const legend = donutSlices.map((s) => {
    const pct = spent > 0 ? Math.round((s.value / spent) * 100) : 0;
    return `<li><span class="dot" style="background:${s.color}"></span>${esc(s.label)}
      <b>${money0(s.value)}</b><em>${pct}%</em></li>`;
  }).join('');
  const totalBudget = budgets.reduce((s, b) => s + b.budget, 0);
  const overCount = budgets.filter((b) => b.spent > b.budget).length;
  const goals = state.goals;
  const goalsTotal = goals.reduce((s, g) => s + g.saved, 0);
  const goalsTarget = goals.reduce((s, g) => s + g.target, 0);
  return `
  <section class="kpis">
    <div class="kpi"><span>Income · ${esc(monthLabel(state.month))}</span><strong class="green">${money(t.income)}</strong><small>${t.count} transactions this month</small></div>
    <div class="kpi"><span>Spent</span><strong>${money(t.spent)}</strong><small>of ${money(totalBudget)} budgeted</small></div>
    <div class="kpi"><span>Left to spend</span><strong class="${t.left < 0 ? 'red' : ''}">${money(t.left)}</strong><small>${overCount ? overCount + ' categor' + (overCount === 1 ? 'y' : 'ies') + ' over budget' : 'All categories on track'}</small></div>
    <div class="kpi"><span>Saved this month</span><strong class="green">${savedPct.toFixed(1)}%</strong><small>${money(Math.max(0, t.left))} kept of ${money(t.income)}</small></div>
  </section>

  <section class="grid">
    <div class="card donut-card">
      <h2>Where the money went</h2>
      <p class="muted">Spending by category, ${esc(monthLabel(state.month))}</p>
      <canvas id="donut" width="280" height="280" data-slices='${JSON.stringify(donutSlices)}' aria-label="Donut chart of spending by category"></canvas>
      <ul class="legend">${legend}</ul>
    </div>

    <div class="card">
      <h2>Budgets — ${esc(monthLabel(state.month))}</h2>
      <p class="muted">Monthly plan vs actual spending <a href="#/budgets">Edit budgets →</a></p>
      <div class="budgets">${budgets.map(budgetBar).join('')}</div>
    </div>

    <div class="card goals-card">
      <h2>Savings goals</h2>
      <p class="muted">${money0(goalsTotal)} saved of ${money0(goalsTarget)} total <a href="#/goals">Manage goals →</a></p>
      ${goals.map((g) => {
        const pct = Math.min(100, (g.saved / g.target) * 100);
        return `<div class="goal">
          <div class="ghead"><strong>${esc(g.name)}</strong><span>${money0(g.saved)} <em>of ${money0(g.target)}</em></span></div>
          <div class="bar"><i style="width:${pct}%;background:#1f9d63"></i></div>
          <div class="bsub">${Math.round(pct)}% · ${money0(g.target - g.saved)} to go</div>
        </div>`;
      }).join('')}
      <div class="tip"><strong>Tip:</strong> ${tipFor(state)}</div>
    </div>
  </section>

  <section class="grid grid2">
    <div class="card">
      <h2>Income vs spending — last 3 months</h2>
      <p class="muted"><span class="sw green"></span> Income &nbsp; <span class="sw blue"></span> Spending</p>
      <canvas id="trend" height="220" aria-label="Bar chart of income versus spending"></canvas>
    </div>
    <div class="card">
      <h2>Recent transactions</h2>
      <p class="muted">Newest first <a href="#/transactions">See all →</a></p>
      <div class="tscroll"><table class="tx"><thead><tr><th>Date</th><th>What</th><th>Category</th><th class="r">Amount</th><th></th></tr></thead>
      <tbody>${recent.map(txRow).join('')}</tbody></table></div>
    </div>
  </section>`;
}

export function monthTxSorted(state) {
  return [...state.transactions]
    .filter((t) => t.date.startsWith(state.month))
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

export function transactionsHTML(state, filter) {
  const all = monthTxSorted(state);
  const list = all.filter((t) => {
    if (filter.cat && filter.cat !== 'all' && t.cat !== filter.cat && !(filter.cat === 'income' && t.kind === 'income')) return false;
    if (filter.q && !t.desc.toLowerCase().includes(filter.q.toLowerCase())) return false;
    return true;
  });
  const t = monthTotals(state, state.month);
  const opts = CATEGORIES.map((c) => `<option value="${c.id}" ${filter.cat === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('');
  return `
  <section class="pagehead">
    <div><h1>Transactions</h1><p class="muted">${all.length} entries in ${esc(monthLabel(state.month))} — ${money(t.income)} in, ${money(t.spent)} out.</p></div>
    <div class="tools">
      <input id="tx-search" type="search" placeholder="Search transactions…" value="${esc(filter.q || '')}" aria-label="Search transactions">
      <select id="tx-filter" aria-label="Filter by category">
        <option value="all">All categories</option>
        <option value="income" ${filter.cat === 'income' ? 'selected' : ''}>Income</option>
        ${opts}
      </select>
      <button class="btn" id="export-csv" type="button">Export CSV</button>
    </div>
  </section>
  ${addFormHTML(state)}
  <div class="card">
    <div class="tscroll"><table class="tx"><thead><tr><th>Date</th><th>What</th><th>Category</th><th class="r">Amount</th><th></th></tr></thead>
    <tbody>${list.length ? list.map(txRow).join('') : `<tr><td colspan="5" class="empty">No transactions match. Try another search or add one above.</td></tr>`}</tbody></table></div>
  </div>`;
}

export function addFormHTML(state) {
  const today = state.month + '-28';
  const opts = CATEGORIES.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join('');
  return `<form id="add-form" class="card addform">
    <h2>Add a transaction</h2>
    <div class="frow">
      <label>Date <input name="date" type="date" value="${today}" required></label>
      <label class="wide">Description <input name="desc" type="text" placeholder="e.g. Weekly shop — GreenMart" maxlength="80" required></label>
      <label>Type
        <select name="kind"><option value="expense">Expense</option><option value="income">Income</option></select>
      </label>
      <label>Category
        <select name="cat">${opts}</select>
      </label>
      <label>Amount ($) <input name="amount" type="number" min="0.01" step="0.01" placeholder="0.00" required></label>
      <button class="btn primary" type="submit">Add transaction</button>
    </div>
    <p class="muted small">Income entries ask for a source instead of a category. Everything saves on this device.</p>
  </form>`;
}

export function budgetsHTML(state) {
  const budgets = budgetStatus(state, state.month);
  const totalBudget = budgets.reduce((s, b) => s + b.budget, 0);
  const totalSpent = budgets.reduce((s, b) => s + b.spent, 0);
  return `
  <section class="pagehead">
    <div><h1>Monthly budgets</h1><p class="muted">Plan for ${esc(monthLabel(state.month))}: ${money0(totalBudget)} planned, ${money0(totalSpent)} spent. Click a budget amount to change it.</p></div>
  </section>
  <div class="grid budgets-grid">
  ${budgets.map((b) => {
    const pct = Math.min(100, b.pct);
    const over = b.spent > b.budget;
    return `<div class="card bcard">
      <div class="bchead"><span>${catDot(b.id)}<strong>${esc(b.name)}</strong></span>
        <span class="bmuted">${esc(b.hint)}</span></div>
      <div class="bigedit">$<input class="budget-input" data-budget-cat="${b.id}" type="number" min="0" step="5" value="${b.budget}" aria-label="Monthly budget for ${esc(b.name)}"> <span class="per">/ month</span></div>
      <div class="bar tall"><i style="width:${pct}%;background:${over ? '#dc2626' : b.color}"></i></div>
      <div class="bsub">${money0(b.spent)} spent · ${over
        ? `<b class="over">${money0(b.spent - b.budget)} over</b>`
        : `${money0(b.budget - b.spent)} left`} · ${Math.round(b.pct)}%</div>
    </div>`;
  }).join('')}
  </div>
  <div class="card">
    <h2>How the plan is doing</h2>
    <p>${budgetAdvice(state)}</p>
  </div>`;
}

export function goalsHTML(state) {
  return `
  <section class="pagehead">
    <div><h1>Savings goals</h1><p class="muted">Money set aside for what matters next. Add funds from this month's leftover cash, or start a new goal.</p></div>
  </section>
  <div class="grid goals-grid">
  ${state.goals.map((g) => {
    const pct = Math.min(100, (g.saved / g.target) * 100);
    const left = Math.max(0, g.target - g.saved);
    return `<div class="card gcard">
      <div class="gwrap">
        <canvas class="ring" data-pct="${pct}" data-color="#1f9d63" width="72" height="72" aria-label="${Math.round(pct)} percent of ${esc(g.name)} saved"></canvas>
        <div><h2>${esc(g.name)}</h2><p class="muted">${esc(g.note)}</p></div>
      </div>
      <p class="gnums"><strong>${money0(g.saved)}</strong> of ${money0(g.target)} · ${money0(left)} to go</p>
      <div class="bar"><i style="width:${pct}%;background:#1f9d63"></i></div>
      <form class="gadd" data-goal="${g.id}">
        <label>Add funds ($) <input name="amount" type="number" min="1" step="1" placeholder="50" required></label>
        <button class="btn primary" type="submit">Add to goal</button>
      </form>
    </div>`;
  }).join('')}
  </div>
  <form id="new-goal" class="card addform">
    <h2>Start a new goal</h2>
    <div class="frow">
      <label class="wide">Goal name <input name="name" type="text" placeholder="e.g. Holiday gifts" maxlength="60" required></label>
      <label>Target ($) <input name="target" type="number" min="1" step="10" placeholder="500" required></label>
      <label>Already saved ($) <input name="saved" type="number" min="0" step="10" value="0"></label>
      <button class="btn primary" type="submit">Create goal</button>
    </div>
  </form>`;
}

export function reportsHTML(state) {
  const t = monthTotals(state, state.month);
  const budgets = budgetStatus(state, state.month)
    .filter((b) => b.spent > 0)
    .sort((a, b) => b.spent - a.spent);
  const top = budgets.slice(0, 5);
  const rows = MONTHS.map((m) => {
    const mt = monthTotals(state, m);
    return { label: monthLabel(m).replace(' 2026', ''), income: mt.income, spent: mt.spent };
  });
  const avgSpent = rows.reduce((s, r) => s + r.spent, 0) / rows.length;
  const biggest = top[0];
  return `
  <section class="pagehead">
    <div><h1>Reports — ${esc(monthLabel(state.month))}</h1><p class="muted">The month in numbers, and how it compares with the last two.</p></div>
  </section>
  <section class="kpis">
    <div class="kpi"><span>Average monthly spending</span><strong>${money(avgSpent)}</strong><small>over ${rows.length} months</small></div>
    <div class="kpi"><span>Biggest category</span><strong>${biggest ? esc(biggest.name) : '—'}</strong><small>${biggest ? money(biggest.spent) + ' · ' + Math.round((biggest.spent / Math.max(1, t.spent)) * 100) + '% of spending' : ''}</small></div>
    <div class="kpi"><span>Transactions</span><strong>${t.count}</strong><small>${monthTxSorted(state).filter((x) => x.kind === 'income').length} income · ${monthTxSorted(state).filter((x) => x.kind === 'expense').length} expenses</small></div>
    <div class="kpi"><span>Budget used</span><strong>${Math.round((t.spent / Math.max(1, budgets.reduce((s, b) => s + b.budget, 0))) * 100)}%</strong><small>of the monthly plan</small></div>
  </section>
  <section class="grid grid2">
    <div class="card">
      <h2>Income vs spending — last 3 months</h2>
      <p class="muted"><span class="sw green"></span> Income &nbsp; <span class="sw blue"></span> Spending</p>
      <canvas id="trend" height="220" data-months='${JSON.stringify(rows)}' aria-label="Bar chart of income versus spending"></canvas>
    </div>
    <div class="card">
      <h2>Top spending categories</h2>
      <p class="muted">Where the money actually went this month</p>
      <ol class="toplist">
        ${top.map((b, i) => `<li><span class="rank">${i + 1}</span>${catDot(b.id)}${esc(b.name)}
          <b>${money(b.spent)}</b><em>${Math.round((b.spent / Math.max(1, t.spent)) * 100)}%</em></li>`).join('')}
      </ol>
      <p>${reportAdvice(state, t, top)}</p>
    </div>
  </section>
  <div class="card">
    <h2>Month by month</h2>
    <div class="tscroll"><table class="tx"><thead><tr><th>Month</th><th class="r">Income</th><th class="r">Spent</th><th class="r">Left</th><th class="r">Saved</th></tr></thead>
    <tbody>${rows.map((r) => {
      const mt = monthTotals(state, MONTHS[rows.indexOf(r)]);
      const saved = mt.income > 0 ? Math.max(0, ((mt.income - mt.spent) / mt.income) * 100) : 0;
      return `<tr><td>${esc(r.label)} 2026</td><td class="r amt in">+${money(mt.income)}</td><td class="r amt out">−${money(mt.spent)}</td><td class="r">${money(mt.left)}</td><td class="r">${saved.toFixed(1)}%</td></tr>`;
    }).join('')}</tbody></table></div>
  </div>`;
}

function tipFor(state) {
  const t = monthTotals(state, state.month);
  const budgets = budgetStatus(state, state.month);
  const over = budgets.filter((b) => b.spent > b.budget);
  if (over.length) {
    const worst = over.sort((a, b) => (b.spent - b.budget) - (a.spent - a.budget))[0];
    return `${worst.name} is ${money0(worst.spent - worst.budget)} over its budget — move that amount from a category with room left, or trim one takeaway a week.`;
  }
  if (t.left > 0) return `You have ${money0(t.left)} left this month. Send it to your emergency fund and it hits ${money0(8200 + Math.min(t.left, 1800))} of its $10,000 target.`;
  return 'Spending matches income this month — a good moment to review next month’s plan on the Budgets page.';
}

function budgetAdvice(state) {
  const budgets = budgetStatus(state, state.month);
  const over = budgets.filter((b) => b.spent > b.budget);
  const under = budgets.filter((b) => b.pct < 60 && b.budget > 0);
  if (over.length === 0) return 'Every category is inside its budget this month. The plan is working — the biggest cushion is in ' + (under[0] ? under[0].name + ', with ' + money0(under[0].budget - under[0].spent) + ' unspent.' : 'the categories below.') + ' Consider moving unspent money to a savings goal instead of letting it roll into next month’s spending.';
  return over.map((b) => `${b.name} is ${money0(b.spent - b.budget)} over its ${money0(b.budget)} budget`).join('; ') + '. Either raise the budget to match real life, or cut back in the last week of the month — the choice is yours, but pick one and write it down.';
}

function reportAdvice(state, t, top) {
  if (!top.length) return 'No spending recorded yet this month.';
  const biggest = top[0];
  const share = Math.round((biggest.spent / Math.max(1, t.spent)) * 100);
  if (share >= 40) return `${biggest.name} alone is ${share}% of everything spent. That is normal for housing, but if it is groceries or dining, a weekly shop list usually cuts it by a tenth.`;
  return `Spending is spread out — no single category passes 40%. The quickest win is usually the second-biggest category, ${top[1] ? top[1].name : 'the next one down'}: a small weekly cap there adds up fast.`;
}
