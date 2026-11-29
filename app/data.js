// Hearth — seed data + local store. All figures are the Rivera household's
// November 2026 books; the app never fetches anything over the network.
export const STORE_KEY = 'hearth-budget-v1';

export const CATEGORIES = [
  { id: 'housing', name: 'Housing', color: '#2f6f5e' },
  { id: 'groceries', name: 'Groceries', color: '#5b8c5a' },
  { id: 'transport', name: 'Transport', color: '#3e7cb1' },
  { id: 'utilities', name: 'Utilities', color: '#e0a458' },
  { id: 'dining', name: 'Dining Out', color: '#d95d39' },
  { id: 'entertainment', name: 'Entertainment', color: '#7b5ea7' },
  { id: 'health', name: 'Health', color: '#c1666b' },
  { id: 'education', name: 'Education', color: '#4a7c59' },
  { id: 'clothing', name: 'Clothing', color: '#8d6b9e' },
  { id: 'other', name: 'Other', color: '#8a8d91' },
];

export const INCOME_CATEGORIES = [
  { id: 'salary', name: 'Salary', color: '#2f6f5e' },
  { id: 'freelance', name: 'Freelance', color: '#3e7cb1' },
  { id: 'other-income', name: 'Other Income', color: '#8a8d91' },
];

export function seedData() {
  return {
    household: 'The Rivera Family',
    month: '2026-11',
    members: [
      { id: 'alex', name: 'Alex Rivera', role: 'Dad', color: '#2f6f5e' },
      { id: 'maria', name: 'Maria Rivera', role: 'Mom', color: '#c1666b' },
      { id: 'leo', name: 'Leo Rivera', role: 'Son, 12', color: '#3e7cb1' },
      { id: 'sofia', name: 'Sofia Rivera', role: 'Daughter, 9', color: '#7b5ea7' },
    ],
    budgets: {
      housing: 1850, groceries: 720, transport: 380, utilities: 260,
      dining: 240, entertainment: 180, health: 200, education: 320,
      clothing: 150, other: 120,
    },
    savingsGoal: 1200,
    // Monthly aggregates Jun–Oct for the trend chart (Nov comes from transactions).
    history: [
      { month: '2026-06', income: 9680, spending: 4210 },
      { month: '2026-07', income: 9840, spending: 4380 },
      { month: '2026-08', income: 9720, spending: 5120 },
      { month: '2026-09', income: 9840, spending: 4290 },
      { month: '2026-10', income: 9910, spending: 4450 },
    ],
    transactions: [
      { id: 't01', date: '2026-11-01', type: 'income', category: 'salary', member: 'alex', note: 'Alex — November salary', amount: 5400 },
      { id: 't02', date: '2026-11-01', type: 'income', category: 'salary', member: 'maria', note: 'Maria — November salary', amount: 3800 },
      { id: 't03', date: '2026-11-01', type: 'expense', category: 'housing', member: 'alex', note: 'November rent', amount: 1850 },
      { id: 't04', date: '2026-11-02', type: 'expense', category: 'groceries', member: 'maria', note: 'Weekly shop — GreenMart', amount: 148.20 },
      { id: 't05', date: '2026-11-03', type: 'expense', category: 'transport', member: 'alex', note: 'Fuel — Shell', amount: 52.40 },
      { id: 't06', date: '2026-11-04', type: 'expense', category: 'utilities', member: 'maria', note: 'Electric bill — City Power', amount: 96.35 },
      { id: 't07', date: '2026-11-05', type: 'expense', category: 'dining', member: 'alex', note: 'Family dinner — Nonna’s', amount: 68.50 },
      { id: 't08', date: '2026-11-06', type: 'expense', category: 'education', member: 'leo', note: 'Leo — math workbook set', amount: 42.00 },
      { id: 't09', date: '2026-11-07', type: 'expense', category: 'groceries', member: 'maria', note: 'Weekly shop — GreenMart', amount: 132.75 },
      { id: 't10', date: '2026-11-08', type: 'expense', category: 'entertainment', member: 'sofia', note: 'Movie night — 4 tickets', amount: 46.00 },
      { id: 't11', date: '2026-11-09', type: 'expense', category: 'transport', member: 'maria', note: 'Bus passes — Maria + Leo', amount: 38.00 },
      { id: 't12', date: '2026-11-10', type: 'expense', category: 'health', member: 'alex', note: 'Dentist checkup — Alex', amount: 85.00 },
      { id: 't13', date: '2026-11-11', type: 'expense', category: 'groceries', member: 'maria', note: 'Weekly shop — GreenMart', amount: 121.40 },
      { id: 't14', date: '2026-11-12', type: 'expense', category: 'clothing', member: 'sofia', note: 'Sofia — winter jacket', amount: 64.90 },
      { id: 't15', date: '2026-11-13', type: 'expense', category: 'dining', member: 'maria', note: 'Lunch with friends — Café Luna', amount: 34.20 },
      { id: 't16', date: '2026-11-14', type: 'expense', category: 'entertainment', member: 'leo', note: 'Leo — game subscription', amount: 14.99 },
      { id: 't17', date: '2026-11-15', type: 'income', category: 'freelance', member: 'maria', note: 'Maria — logo design (freelance)', amount: 640 },
      { id: 't18', date: '2026-11-15', type: 'expense', category: 'utilities', member: 'alex', note: 'Internet — FiberHome', amount: 59.00 },
      { id: 't19', date: '2026-11-16', type: 'expense', category: 'groceries', member: 'maria', note: 'Weekly shop — GreenMart', amount: 128.60 },
      { id: 't20', date: '2026-11-17', type: 'expense', category: 'transport', member: 'alex', note: 'Fuel — Shell', amount: 48.10 },
      { id: 't21', date: '2026-11-18', type: 'expense', category: 'education', member: 'maria', note: 'Sofia — piano lessons (Nov)', amount: 120.00 },
      { id: 't22', date: '2026-11-19', type: 'expense', category: 'health', member: 'maria', note: 'Pharmacy — vitamins', amount: 28.40 },
      { id: 't23', date: '2026-11-20', type: 'expense', category: 'dining', member: 'alex', note: 'Pizza night — takeaway', amount: 42.75 },
      { id: 't24', date: '2026-11-21', type: 'expense', category: 'groceries', member: 'maria', note: 'Weekly shop — GreenMart', amount: 81.30 },
      { id: 't25', date: '2026-11-22', type: 'expense', category: 'transport', member: 'alex', note: 'Car wash + parking', amount: 24.50 },
      { id: 't26', date: '2026-11-23', type: 'expense', category: 'utilities', member: 'alex', note: 'Water bill', amount: 58.60 },
      { id: 't27', date: '2026-11-24', type: 'expense', category: 'education', member: 'leo', note: 'Leo — science fair materials', amount: 36.50 },
      { id: 't28', date: '2026-11-25', type: 'expense', category: 'entertainment', member: 'sofia', note: 'Streaming — family plan', amount: 15.99 },
      { id: 't29', date: '2026-11-26', type: 'expense', category: 'health', member: 'sofia', note: 'Sofia — flu shot', amount: 54.00 },
      { id: 't30', date: '2026-11-27', type: 'expense', category: 'dining', member: 'maria', note: 'Thanksgiving groceries top-up', amount: 41.80 },
      { id: 't31', date: '2026-11-27', type: 'expense', category: 'clothing', member: 'leo', note: 'Leo — sneakers', amount: 31.20 },
      { id: 't32', date: '2026-11-28', type: 'expense', category: 'transport', member: 'maria', note: 'Rideshare — airport run', amount: 22.40 },
      { id: 't33', date: '2026-11-28', type: 'expense', category: 'groceries', member: 'maria', note: 'Thanksgiving dinner shop', amount: 96.75 },
      { id: 't34', date: '2026-11-28', type: 'expense', category: 'education', member: 'alex', note: 'Leo — coding course (Nov)', amount: 86.00 },
      { id: 't35', date: '2026-11-28', type: 'expense', category: 'entertainment', member: 'alex', note: 'Board game — family night', amount: 64.90 },
    ],
  };
}

export function loadStore() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.transactions)) return parsed;
    }
  } catch { /* corrupted storage: fall through to seed */ }
  const seed = seedData();
  saveStore(seed);
  return seed;
}

export function saveStore(data) {
  localStorage.setItem(STORE_KEY, JSON.stringify(data));
}

export function resetStore() {
  const seed = seedData();
  saveStore(seed);
  return seed;
}

export function monthLabel(ym) {
  const [y, m] = ym.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

export function shortMonth(ym) {
  const [y, m] = ym.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString('en-US', { month: 'short' });
}

export function money(n) {
  return '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function money0(n) {
  return '$' + Math.round(Number(n)).toLocaleString('en-US');
}

export function categoryOf(id) {
  return CATEGORIES.find((c) => c.id === id) || INCOME_CATEGORIES.find((c) => c.id === id) || { id, name: id, color: '#8a8d91' };
}

export function memberOf(data, id) {
  return data.members.find((m) => m.id === id) || { id, name: 'Unknown', role: '', color: '#8a8d91' };
}

export function totals(data, month) {
  let income = 0, spending = 0;
  for (const t of data.transactions) {
    if (month && !t.date.startsWith(month)) continue;
    if (t.type === 'income') income += t.amount;
    else spending += t.amount;
  }
  return { income, spending, remaining: income - spending };
}

export function spendingByCategory(data, month) {
  const map = new Map(CATEGORIES.map((c) => [c.id, 0]));
  for (const t of data.transactions) {
    if (t.type !== 'expense') continue;
    if (month && !t.date.startsWith(month)) continue;
    map.set(t.category, (map.get(t.category) || 0) + t.amount);
  }
  return CATEGORIES.map((c) => ({ ...c, spent: map.get(c.id) || 0 }));
}

export function spendingByMember(data, month) {
  return data.members.map((m) => ({
    ...m,
    spent: data.transactions.reduce((s, t) => (t.type === 'expense' && t.member === m.id && (!month || t.date.startsWith(month)) ? s + t.amount : s), 0),
    earned: data.transactions.reduce((s, t) => (t.type === 'income' && t.member === m.id && (!month || t.date.startsWith(month)) ? s + t.amount : s), 0),
  }));
}
