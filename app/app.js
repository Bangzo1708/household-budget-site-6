// HomeLedger app: routing, state and every control on the page.
// Hash routes: #/ dashboard, #/transactions, #/budgets, #/goals, #/reports.

import {
  CATEGORIES, MONTHS, loadState, saveState, resetState, monthTotals,
  monthLabel, prevMonth, nextMonth, money,
} from './data.js';
import { drawDonut, drawTrend, drawGoalRing } from './charts.js';
import {
  dashboardHTML, transactionsHTML, budgetsHTML, goalsHTML, reportsHTML, esc,
} from './views.js';

let state = loadState();
let txFilter = { cat: 'all', q: '' };
let editingTx = null;

const root = document.getElementById('view');
const monthLabelEl = document.getElementById('month-label');
const prevBtn = document.getElementById('month-prev');
const nextBtn = document.getElementById('month-next');

function route() {
  const hash = location.hash || '#/';
  const page = hash.replace(/^#\/?/, '').split('/')[0] || 'dashboard';
  document.querySelectorAll('.nav a').forEach((a) => {
    a.classList.toggle('active', a.dataset.page === page);
  });
  if (page === 'transactions') root.innerHTML = transactionsHTML(state, txFilter);
  else if (page === 'budgets') root.innerHTML = budgetsHTML(state);
  else if (page === 'goals') root.innerHTML = goalsHTML(state);
  else if (page === 'reports') root.innerHTML = reportsHTML(state);
  else root.innerHTML = dashboardHTML(state);
  afterRender(page);
  window.scrollTo(0, 0);
}

function trendRows() {
  return MONTHS.map((m) => {
    const t = monthTotals(state, m);
    return { label: monthLabel(m).replace(' 2026', ''), income: t.income, spent: t.spent };
  });
}

function afterRender(page) {
  monthLabelEl.textContent = monthLabel(state.month);
  prevBtn.disabled = state.month === MONTHS[0];
  nextBtn.disabled = state.month === MONTHS[MONTHS.length - 1];
  const donut = document.getElementById('donut');
  if (donut) {
    const slices = JSON.parse(donut.dataset.slices || '[]');
    drawDonut(donut, slices);
  }
  const trend = document.getElementById('trend');
  if (trend) {
    const months = trend.dataset.months ? JSON.parse(trend.dataset.months) : trendRows();
    drawTrend(trend, months);
  }
  document.querySelectorAll('canvas.ring').forEach((c) => {
    drawGoalRing(c, Number(c.dataset.pct || 0), c.dataset.color || '#1f9d63');
  });
  wirePage(page);
}

function rerender() {
  saveState(state);
  route();
}

function wirePage(page) {
  // Month navigation (header).
  // Add-transaction form (dashboard + transactions page).
  const addForm = document.getElementById('add-form');
  if (addForm) {
    const kindSel = addForm.elements.kind;
    const catSel = addForm.elements.cat;
    const syncKind = () => {
      catSel.disabled = kindSel.value === 'income';
      catSel.closest('label').style.opacity = kindSel.value === 'income' ? 0.45 : 1;
    };
    kindSel.addEventListener('change', syncKind);
    syncKind();
    addForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(addForm);
      const amount = Math.round(Number(fd.get('amount')) * 100) / 100;
      const desc = String(fd.get('desc') || '').trim();
      const date = String(fd.get('date') || state.month + '-01');
      if (!desc || !(amount > 0) || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return;
      const kind = fd.get('kind') === 'income' ? 'income' : 'expense';
      state.transactions.push({
        id: 'u' + Date.now().toString(36),
        date,
        desc,
        cat: kind === 'income' ? 'income' : String(fd.get('cat') || 'other'),
        amount,
        kind,
        src: kind === 'income' ? 'Other income' : undefined,
      });
      editingTx = null;
      rerender();
      flash('Transaction added.');
    });
  }
  // Edit / delete transaction buttons.
  root.querySelectorAll('[data-del-tx]').forEach((b) => {
    b.addEventListener('click', () => {
      const t = state.transactions.find((x) => x.id === b.dataset.delTx);
      if (!t) return;
      if (!window.confirm(`Delete "${t.desc}" (${money(t.amount)})?`)) return;
      state.transactions = state.transactions.filter((x) => x.id !== b.dataset.delTx);
      rerender();
      flash('Transaction deleted.');
    });
  });
  root.querySelectorAll('[data-edit-tx]').forEach((b) => {
    b.addEventListener('click', () => {
      const t = state.transactions.find((x) => x.id === b.dataset.editTx);
      if (!t) return;
      const amount = window.prompt(`New amount for "${t.desc}" (current ${money(t.amount)}):`, String(t.amount));
      if (amount === null) return;
      const n = Math.round(Number(amount) * 100) / 100;
      if (!(n > 0)) { window.alert('Enter an amount above zero.'); return; }
      t.amount = n;
      const desc = window.prompt('Description:', t.desc);
      if (desc !== null && desc.trim()) t.desc = desc.trim().slice(0, 80);
      rerender();
      flash('Transaction updated.');
    });
  });
  // Transactions page: search + filter + CSV export.
  const search = document.getElementById('tx-search');
  if (search) {
    search.addEventListener('input', () => { txFilter.q = search.value; refreshTxList(); });
  }
  const filter = document.getElementById('tx-filter');
  if (filter) {
    filter.addEventListener('change', () => { txFilter.cat = filter.value; refreshTxList(); });
  }
  const csvBtn = document.getElementById('export-csv');
  if (csvBtn) csvBtn.addEventListener('click', exportCsv);
  // Budgets page: inline budget editing.
  root.querySelectorAll('.budget-input').forEach((input) => {
    input.addEventListener('change', () => {
      const n = Math.max(0, Math.round(Number(input.value) || 0));
      state.budgets[input.dataset.budgetCat] = n;
      rerender();
      flash('Budget updated.');
    });
  });
  // Goals page: add funds + new goal.
  root.querySelectorAll('form.gadd').forEach((f) => {
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      const g = state.goals.find((x) => x.id === f.dataset.goal);
      if (!g) return;
      const n = Math.round(Number(new FormData(f).get('amount')) || 0);
      if (!(n > 0)) return;
      g.saved = Math.min(g.target, g.saved + n);
      rerender();
      flash(`Added ${money(n)} to ${g.name}.`);
    });
  });
  const newGoal = document.getElementById('new-goal');
  if (newGoal) {
    newGoal.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(newGoal);
      const name = String(fd.get('name') || '').trim();
      const target = Math.round(Number(fd.get('target')) || 0);
      const saved = Math.max(0, Math.round(Number(fd.get('saved')) || 0));
      if (!name || !(target > 0)) return;
      state.goals.push({ id: 'g' + Date.now().toString(36), name, target, saved: Math.min(saved, target), note: 'Created by you.' });
      rerender();
      flash(`Goal "${name}" created.`);
    });
  }
}

function refreshTxList() {
  // Re-render only the table on the transactions page, keeping focus.
  const page = (location.hash || '#/').replace(/^#\/?/, '').split('/')[0];
  if (page !== 'transactions') return;
  const pos = document.getElementById('tx-search')?.selectionStart ?? null;
  route();
  const search = document.getElementById('tx-search');
  if (search && pos !== null) { search.focus(); search.setSelectionRange(pos, pos); }
}

function exportCsv() {
  const rows = [['Date', 'Description', 'Category', 'Type', 'Amount']];
  const list = [...state.transactions]
    .filter((t) => t.date.startsWith(state.month))
    .sort((a, b) => (a.date < b.date ? 1 : -1));
  for (const t of list) {
    const cat = t.kind === 'income' ? (t.src || 'Income') : (CATEGORIES.find((c) => c.id === t.cat)?.name || t.cat);
    rows.push([t.date, `"${t.desc.replace(/"/g, '""')}"`, cat, t.kind, t.amount.toFixed(2)]);
  }
  const blob = new Blob([rows.map((r) => r.join(',')).join('\n')], { type: 'text/csv' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `homeledger-${state.month}.csv`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

function flash(msg) {
  let toast = document.getElementById('toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => toast.classList.remove('show'), 2200);
}

prevBtn.addEventListener('click', () => { state.month = prevMonth(state.month); rerender(); });
nextBtn.addEventListener('click', () => { state.month = nextMonth(state.month); rerender(); });

document.getElementById('reset-demo').addEventListener('click', () => {
  if (!window.confirm('Reset everything back to the Alvarez family demo data? Your changes will be lost.')) return;
  state = resetState();
  txFilter = { cat: 'all', q: '' };
  rerender();
  flash('Demo data restored.');
});

window.addEventListener('hashchange', route);
window.addEventListener('resize', () => {
  const donut = document.getElementById('donut');
  if (donut) drawDonut(donut, JSON.parse(donut.dataset.slices || '[]'));
  const trend = document.getElementById('trend');
  if (trend) {
    const months = trend.dataset.months ? JSON.parse(trend.dataset.months) : trendRows();
    drawTrend(trend, months);
  }
});

route();
