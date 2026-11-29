// HomeLedger data: categories, seed transactions, budgets and savings goals.
// All figures are the Alvarez family's real demo books for Sep-Nov 2026.
// State is kept in memory and saved to localStorage on every change.

export const CATEGORIES = [
  { id: 'housing', name: 'Housing', color: '#2f6fed', hint: 'Rent, mortgage, repairs' },
  { id: 'groceries', name: 'Groceries', color: '#1f9d63', hint: 'Supermarket, market stall' },
  { id: 'dining', name: 'Dining out', color: '#e07b39', hint: 'Restaurants, takeaway, coffee' },
  { id: 'transport', name: 'Transport', color: '#7c5cd6', hint: 'Fuel, bus, car service' },
  { id: 'utilities', name: 'Utilities', color: '#0e7490', hint: 'Electricity, water, internet' },
  { id: 'entertainment', name: 'Entertainment', color: '#db2777', hint: 'Movies, streaming, games' },
  { id: 'health', name: 'Health', color: '#0891b2', hint: 'Pharmacy, doctor, gym' },
  { id: 'shopping', name: 'Shopping', color: '#b45309', hint: 'Clothes, home goods, gifts' },
  { id: 'kids', name: 'Kids & school', color: '#4d7c0f', hint: 'School fees, books, activities' },
  { id: 'other', name: 'Other', color: '#64748b', hint: 'Anything else' },
];

export const INCOME_SOURCES = ['Salary', 'Side work', 'Refund', 'Interest', 'Gift', 'Other income'];

export const MONTHS = ['2026-09', '2026-10', '2026-11'];
export const MONTH_NAMES = {
  '2026-09': 'September 2026',
  '2026-10': 'October 2026',
  '2026-11': 'November 2026',
};

// Monthly budget per category (same plan each month; editable on the Budgets page).
export const DEFAULT_BUDGETS = {
  housing: 1450, groceries: 620, dining: 280, transport: 310,
  utilities: 240, entertainment: 150, health: 180, shopping: 220,
  kids: 260, other: 120,
};

export const DEFAULT_GOALS = [
  { id: 'g1', name: 'Emergency fund', target: 10000, saved: 8200, note: 'Six months of essentials, kept in a separate savings account.' },
  { id: 'g2', name: 'Family vacation', target: 2400, saved: 1350, note: 'Beach trip in July — flights, hotel and food for four.' },
  { id: 'g3', name: 'New car down payment', target: 9000, saved: 4600, note: 'Trade in the old sedan next spring; aiming for half the price up front.' },
];

// id, date, description, category, amount (>0 expense, income uses type:'income')
const SEED = [
  // ---- September 2026 ----
  { id: 's01', date: '2026-09-01', desc: 'Salary — Mara Alvarez', cat: 'income', amount: 4900, kind: 'income', src: 'Salary' },
  { id: 's02', date: '2026-09-01', desc: 'Rent — Maple Court Apt 4B', cat: 'housing', amount: 1450, kind: 'expense' },
  { id: 's03', date: '2026-09-02', desc: 'Weekly shop — GreenMart', cat: 'groceries', amount: 148.2, kind: 'expense' },
  { id: 's04', date: '2026-09-03', desc: 'Electricity bill', cat: 'utilities', amount: 96.4, kind: 'expense' },
  { id: 's05', date: '2026-09-05', desc: 'Fuel — Shell station', cat: 'transport', amount: 52.0, kind: 'expense' },
  { id: 's06', date: '2026-09-06', desc: 'School fees — Leo & Ana', cat: 'kids', amount: 240.0, kind: 'expense' },
  { id: 's07', date: '2026-09-08', desc: 'Dinner — Trattoria Roma', cat: 'dining', amount: 64.5, kind: 'expense' },
  { id: 's08', date: '2026-09-10', desc: 'Weekly shop — GreenMart', cat: 'groceries', amount: 132.75, kind: 'expense' },
  { id: 's09', date: '2026-09-12', desc: 'Internet + phone', cat: 'utilities', amount: 89.0, kind: 'expense' },
  { id: 's10', date: '2026-09-14', desc: 'Freelance design — Mara', cat: 'income', amount: 620.0, kind: 'income', src: 'Side work' },
  { id: 's11', date: '2026-09-15', desc: 'Cinema — family night', cat: 'entertainment', amount: 48.0, kind: 'expense' },
  { id: 's12', date: '2026-09-17', desc: 'Weekly shop — GreenMart', cat: 'groceries', amount: 141.3, kind: 'expense' },
  { id: 's13', date: '2026-09-19', desc: 'Pharmacy — vitamins', cat: 'health', amount: 36.9, kind: 'expense' },
  { id: 's14', date: '2026-09-21', desc: 'Bus passes — month', cat: 'transport', amount: 88.0, kind: 'expense' },
  { id: 's15', date: '2026-09-23', desc: 'Kids shoes — Ana', cat: 'shopping', amount: 54.99, kind: 'expense' },
  { id: 's16', date: '2026-09-25', desc: 'Weekly shop — GreenMart', cat: 'groceries', amount: 127.6, kind: 'expense' },
  { id: 's17', date: '2026-09-27', desc: 'Takeaway pizza night', cat: 'dining', amount: 32.4, kind: 'expense' },
  { id: 's18', date: '2026-09-28', desc: 'Water bill', cat: 'utilities', amount: 41.2, kind: 'expense' },
  // ---- October 2026 ----
  { id: 'o01', date: '2026-10-01', desc: 'Salary — Mara Alvarez', cat: 'income', amount: 4900, kind: 'income', src: 'Salary' },
  { id: 'o02', date: '2026-10-01', desc: 'Rent — Maple Court Apt 4B', cat: 'housing', amount: 1450, kind: 'expense' },
  { id: 'o03', date: '2026-10-02', desc: 'Weekly shop — GreenMart', cat: 'groceries', amount: 151.4, kind: 'expense' },
  { id: 'o04', date: '2026-10-04', desc: 'Electricity bill', cat: 'utilities', amount: 101.8, kind: 'expense' },
  { id: 'o05', date: '2026-10-06', desc: 'Fuel — Shell station', cat: 'transport', amount: 48.5, kind: 'expense' },
  { id: 'o06', date: '2026-10-07', desc: 'School books — Leo', cat: 'kids', amount: 76.3, kind: 'expense' },
  { id: 'o07', date: '2026-10-09', desc: 'Weekly shop — GreenMart', cat: 'groceries', amount: 138.9, kind: 'expense' },
  { id: 'o08', date: '2026-10-10', desc: 'Dinner — Sushi House', cat: 'dining', amount: 72.8, kind: 'expense' },
  { id: 'o09', date: '2026-10-12', desc: 'Internet + phone', cat: 'utilities', amount: 89.0, kind: 'expense' },
  { id: 'o10', date: '2026-10-13', desc: 'Freelance design — Mara', cat: 'income', amount: 540.0, kind: 'income', src: 'Side work' },
  { id: 'o11', date: '2026-10-15', desc: 'Streaming — yearly plan', cat: 'entertainment', amount: 119.0, kind: 'expense' },
  { id: 'o12', date: '2026-10-16', desc: 'Weekly shop — GreenMart', cat: 'groceries', amount: 144.2, kind: 'expense' },
  { id: 'o13', date: '2026-10-18', desc: 'Dentist checkup — Mara', cat: 'health', amount: 95.0, kind: 'expense' },
  { id: 'o14', date: '2026-10-20', desc: 'Car service — oil + brakes', cat: 'transport', amount: 186.0, kind: 'expense' },
  { id: 'o15', date: '2026-10-22', desc: 'Winter jackets — kids', cat: 'shopping', amount: 129.5, kind: 'expense' },
  { id: 'o16', date: '2026-10-24', desc: 'Weekly shop — GreenMart', cat: 'groceries', amount: 129.8, kind: 'expense' },
  { id: 'o17', date: '2026-10-26', desc: 'Birthday gift — grandma', cat: 'shopping', amount: 45.0, kind: 'expense' },
  { id: 'o18', date: '2026-10-28', desc: 'Water bill', cat: 'utilities', amount: 44.6, kind: 'expense' },
  { id: 'o19', date: '2026-10-30', desc: 'Refund — returned kettle', cat: 'income', amount: 38.5, kind: 'income', src: 'Refund' },
  // ---- November 2026 ----
  { id: 'n01', date: '2026-11-01', desc: 'Salary — Mara Alvarez', cat: 'income', amount: 4900, kind: 'income', src: 'Salary' },
  { id: 'n02', date: '2026-11-01', desc: 'Rent — Maple Court Apt 4B', cat: 'housing', amount: 1450, kind: 'expense' },
  { id: 'n03', date: '2026-11-02', desc: 'Weekly shop — GreenMart', cat: 'groceries', amount: 156.35, kind: 'expense' },
  { id: 'n04', date: '2026-11-03', desc: 'Electricity bill', cat: 'utilities', amount: 98.7, kind: 'expense' },
  { id: 'n05', date: '2026-11-04', desc: 'Fuel — Shell station', cat: 'transport', amount: 55.0, kind: 'expense' },
  { id: 'n06', date: '2026-11-06', desc: 'School trip — Leo', cat: 'kids', amount: 85.0, kind: 'expense' },
  { id: 'n07', date: '2026-11-07', desc: 'Dinner — Trattoria Roma', cat: 'dining', amount: 68.2, kind: 'expense' },
  { id: 'n08', date: '2026-11-09', desc: 'Weekly shop — GreenMart', cat: 'groceries', amount: 142.6, kind: 'expense' },
  { id: 'n09', date: '2026-11-10', desc: 'Internet + phone', cat: 'utilities', amount: 89.0, kind: 'expense' },
  { id: 'n10', date: '2026-11-11', desc: 'Freelance design — Mara', cat: 'income', amount: 720.0, kind: 'income', src: 'Side work' },
  { id: 'n11', date: '2026-11-12', desc: 'Cinema — family night', cat: 'entertainment', amount: 52.0, kind: 'expense' },
  { id: 'n12', date: '2026-11-13', desc: 'Gym membership — Mara', cat: 'health', amount: 42.0, kind: 'expense' },
  { id: 'n13', date: '2026-11-14', desc: 'Weekly shop — GreenMart', cat: 'groceries', amount: 138.45, kind: 'expense' },
  { id: 'n14', date: '2026-11-16', desc: 'Bus passes — month', cat: 'transport', amount: 88.0, kind: 'expense' },
  { id: 'n15', date: '2026-11-17', desc: 'Takeaway Thai night', cat: 'dining', amount: 41.6, kind: 'expense' },
  { id: 'n16', date: '2026-11-18', desc: 'Pharmacy — cold medicine', cat: 'health', amount: 28.4, kind: 'expense' },
  { id: 'n17', date: '2026-11-19', desc: 'New curtains — living room', cat: 'shopping', amount: 86.9, kind: 'expense' },
  { id: 'n18', date: '2026-11-20', desc: 'Weekly shop — GreenMart', cat: 'groceries', amount: 147.9, kind: 'expense' },
  { id: 'n19', date: '2026-11-21', desc: 'Fuel — Shell station', cat: 'transport', amount: 49.5, kind: 'expense' },
  { id: 'n20', date: '2026-11-22', desc: 'Board games — family night', cat: 'entertainment', amount: 34.99, kind: 'expense' },
  { id: 'n21', date: '2026-11-23', desc: 'Interest — savings account', cat: 'income', amount: 23.4, kind: 'income', src: 'Interest' },
  { id: 'n22', date: '2026-11-24', desc: 'Water bill', cat: 'utilities', amount: 43.1, kind: 'expense' },
  { id: 'n23', date: '2026-11-25', desc: 'Weekly shop — GreenMart', cat: 'groceries', amount: 133.7, kind: 'expense' },
  { id: 'n24', date: '2026-11-26', desc: 'Coffee & cake — Sunday', cat: 'dining', amount: 24.8, kind: 'expense' },
  { id: 'n25', date: '2026-11-27', desc: 'Kids art class — Ana', cat: 'kids', amount: 60.0, kind: 'expense' },
  { id: 'n26', date: '2026-11-28', desc: 'Shoes — Leo', cat: 'shopping', amount: 62.0, kind: 'expense' },
];

const STORAGE_KEY = 'homeledger-v1';

export function freshState() {
  return {
    month: '2026-11',
    transactions: SEED.map((t) => ({ ...t })),
    budgets: { ...DEFAULT_BUDGETS },
    goals: DEFAULT_GOALS.map((g) => ({ ...g })),
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return freshState();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.transactions) || !parsed.budgets || !Array.isArray(parsed.goals)) {
      return freshState();
    }
    return parsed;
  } catch {
    return freshState();
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Private mode or full storage: the site keeps working in memory.
  }
}

export function resetState() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch { /* ignore */ }
  return freshState();
}

export function categoryById(id) {
  return CATEGORIES.find((c) => c.id === id) || CATEGORIES[CATEGORIES.length - 1];
}

export function monthTx(state, month) {
  return state.transactions.filter((t) => t.date.startsWith(month));
}

export function monthTotals(state, month) {
  const list = monthTx(state, month);
  let income = 0;
  let spent = 0;
  const byCat = {};
  for (const t of list) {
    if (t.kind === 'income') income += t.amount;
    else {
      spent += t.amount;
      byCat[t.cat] = (byCat[t.cat] || 0) + t.amount;
    }
  }
  return { income, spent, left: income - spent, byCat, count: list.length };
}

export function budgetStatus(state, month) {
  const totals = monthTotals(state, month);
  return CATEGORIES.map((c) => {
    const budget = state.budgets[c.id] || 0;
    const spent = totals.byCat[c.id] || 0;
    const pct = budget > 0 ? (spent / budget) * 100 : 0;
    return { ...c, budget, spent, pct, over: spent - budget };
  }).filter((row) => row.budget > 0 || row.spent > 0);
}

export function money(n) {
  return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function money0(n) {
  return '$' + Math.round(n).toLocaleString('en-US');
}

export function monthLabel(month) {
  return MONTH_NAMES[month] || month;
}

export function prevMonth(month) {
  const i = MONTHS.indexOf(month);
  return i > 0 ? MONTHS[i - 1] : month;
}

export function nextMonth(month) {
  const i = MONTHS.indexOf(month);
  return i >= 0 && i < MONTHS.length - 1 ? MONTHS[i + 1] : month;
}

export function fmtDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  const names = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${names[m - 1]} ${d}, ${y}`;
}
