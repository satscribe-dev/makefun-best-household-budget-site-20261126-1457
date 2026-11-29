// Hearth — one render function per page. Each returns HTML; wireView attaches
// the page's behaviour (forms, filters, edit/delete) after it is mounted.
import {
  CATEGORIES, INCOME_CATEGORIES, categoryOf, memberOf, money, money0,
  monthLabel, shortMonth, spendingByCategory, spendingByMember, totals,
} from './data.js';
import { donutChart, barChart } from './charts.js';

export function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

const filters = { type: 'all', category: 'all', member: 'all', q: '' };
let editingId = null;

function statCard(label, value, sub, tone) {
  return `<div class="stat ${tone || ''}"><div class="stat-label">${label}</div><div class="stat-value">${value}</div><div class="stat-sub">${sub}</div></div>`;
}

function budgetBar(spent, limit) {
  const pct = limit > 0 ? Math.min(100, Math.round((spent / limit) * 100)) : 0;
  const over = spent > limit;
  return `<div class="bar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><div class="bar-fill ${over ? 'over' : ''}" style="width:${pct}%"></div></div>
  <div class="bar-meta"><span>${money(spent)} of ${money(limit)}</span><span class="${over ? 'over-text' : ''}">${over ? `${money(spent - limit)} over` : `${pct}% used`}</span></div>`;
}

function txRow(t, data) {
  const cat = categoryOf(t.category);
  const mem = memberOf(data, t.member);
  const sign = t.type === 'income' ? '+' : '−';
  return `<tr>
    <td>${t.date.slice(5)}</td>
    <td><span class="dot" style="background:${cat.color}"></span>${esc(cat.name)}</td>
    <td>${esc(t.note)}</td>
    <td>${esc(mem.name.split(' ')[0])}</td>
    <td class="num ${t.type}">${sign}${money(t.amount)}</td>
    <td class="row-actions"><button class="link-btn" data-action="tx-edit" data-id="${t.id}">Edit</button>
    <button class="link-btn danger" data-action="tx-delete" data-id="${t.id}">Delete</button></td>
  </tr>`;
}

function txForm(data) {
  const editing = editingId ? data.transactions.find((t) => t.id === editingId) : null;
  const allCats = [...CATEGORIES.map((c) => ({ ...c, group: 'Spending' })), ...INCOME_CATEGORIES.map((c) => ({ ...c, group: 'Income' }))];
  return `<form class="card form-card" data-form="tx" id="tx-form">
    <h3>${editing ? 'Edit transaction' : 'Add a transaction'}</h3>
    <input type="hidden" name="editing" value="${editing ? editing.id : ''}">
    <div class="form-grid">
      <label>Date<input type="date" name="date" required value="${editing ? editing.date : '2026-11-28'}"></label>
      <label>Type<select name="type"><option value="expense" ${editing && editing.type === 'expense' ? 'selected' : ''}>Expense</option><option value="income" ${editing && editing.type === 'income' ? 'selected' : ''}>Income</option></select></label>
      <label>Category<select name="category">${allCats.map((c) => `<option value="${c.id}" ${editing && editing.category === c.id ? 'selected' : ''}>${c.group} — ${c.name}</option>`).join('')}</select></label>
      <label>Member<select name="member">${data.members.map((m) => `<option value="${m.id}" ${editing && editing.member === m.id ? 'selected' : ''}>${esc(m.name)}</option>`).join('')}</select></label>
      <label class="wide">What was it?<input type="text" name="note" required maxlength="80" placeholder="e.g. Weekly shop — GreenMart" value="${editing ? esc(editing.note) : ''}"></label>
      <label>Amount ($)<input type="number" name="amount" required min="0.01" step="0.01" placeholder="0.00" value="${editing ? editing.amount : ''}"></label>
    </div>
    <div class="form-actions"><button class="btn primary" type="submit">${editing ? 'Save changes' : 'Add transaction'}</button>
    ${editing ? '<button class="btn" type="button" data-action="tx-cancel-edit">Cancel edit</button>' : ''}</div>
  </form>`;
}

export function viewDashboard(data) {
  const t = totals(data, data.month);
  const byCat = spendingByCategory(data, data.month);
  const saved = Math.max(0, t.remaining);
  const saveRate = t.income > 0 ? Math.round((saved / t.income) * 100) : 0;
  const months = [...data.history.map((h) => ({ ...h, label: shortMonth(h.month) })), { income: t.income, spending: t.spending, label: 'Nov' }];
  const topBudgets = byCat
    .map((c) => ({ ...c, limit: data.budgets[c.id] || 0 }))
    .filter((c) => c.limit > 0)
    .sort((a, b) => (b.spent / b.limit) - (a.spent / a.limit))
    .slice(0, 4);
  const recent = [...data.transactions].sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id)).slice(0, 6);
  return `
  <section class="hero"><h1>November at a glance</h1><p class="lede">${esc(data.household)} · ${monthLabel(data.month)} · ${data.transactions.length} transactions tracked</p></section>
  <section class="stats">
    ${statCard('Income', money0(t.income), '3 paydays this month', 'good')}
    ${statCard('Spending', money0(t.spending), `${byCat.filter((c) => c.spent > 0).length} categories used`, 'warn')}
    ${statCard('Left over', money0(t.remaining), `${saveRate}% of income saved`, 'good')}
    ${statCard('Savings goal', money0(data.savingsGoal), saved >= data.savingsGoal ? 'Goal reached — nicely done' : `${money0(data.savingsGoal - saved)} to go`, saved >= data.savingsGoal ? 'good' : '')}
  </section>
  <section class="grid-2">
    <div class="card"><h2>Where the money went</h2><div class="donut-wrap">${donutChart(byCat)}
      <ul class="legend">${byCat.filter((c) => c.spent > 0).sort((a, b) => b.spent - a.spent).map((c) => `<li><span class="dot" style="background:${c.color}"></span>${c.name}<strong>${money0(c.spent)}</strong></li>`).join('')}</ul></div></div>
    <div class="card"><h2>Income vs spending — last 6 months</h2>${barChart(months)}
      <p class="chart-note"><span class="swatch" style="background:#2f6f5e"></span> Income &nbsp; <span class="swatch" style="background:#d95d39"></span> Spending · November is on track: spending is below every month since June.</p></div>
  </section>
  <section class="grid-2">
    <div class="card"><h2>Budgets to watch</h2>${topBudgets.map((c) => `<div class="budget-line"><div class="budget-head"><span><span class="dot" style="background:${c.color}"></span>${c.name}</span><strong>${money0(c.spent)} / ${money0(c.limit)}</strong></div>${budgetBar(c.spent, c.limit)}</div>`).join('')}<p><a class="link" href="#/budgets">See all budgets →</a></p></div>
    <div class="card"><h2>Recent activity</h2><div class="table-scroll"><table class="tx-table"><tbody>${recent.map((t) => txRow(t, data)).join('')}</tbody></table></div><p><a class="link" href="#/transactions">All transactions →</a></p></div>
  </section>`;
}

export function viewTransactions(data) {
  const list = data.transactions
    .filter((t) => (filters.type === 'all' || t.type === filters.type) && (filters.category === 'all' || t.category === filters.category) && (filters.member === 'all' || t.member === filters.member) && (filters.q === '' || (t.note + ' ' + t.category).toLowerCase().includes(filters.q.toLowerCase())))
    .sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
  const t = totals(data, data.month);
  return `
  <section class="hero"><h1>Transactions</h1><p class="lede">${list.length} of ${data.transactions.length} shown · November income ${money0(t.income)} · spending ${money0(t.spending)}</p></section>
  ${txForm(data)}
  <section class="card"><div class="filters">
    <label>Type <select data-filter="type"><option value="all">All</option><option value="income" ${filters.type === 'income' ? 'selected' : ''}>Income</option><option value="expense" ${filters.type === 'expense' ? 'selected' : ''}>Expense</option></select></label>
    <label>Category <select data-filter="category"><option value="all">All categories</option>${[...CATEGORIES, ...INCOME_CATEGORIES].map((c) => `<option value="${c.id}" ${filters.category === c.id ? 'selected' : ''}>${c.name}</option>`).join('')}</select></label>
    <label>Member <select data-filter="member"><option value="all">Everyone</option>${data.members.map((m) => `<option value="${m.id}" ${filters.member === m.id ? 'selected' : ''}>${esc(m.name)}</option>`).join('')}</select></label>
    <label>Search <input type="search" data-filter="q" placeholder="Search notes…" value="${esc(filters.q)}"></label>
  </div>
  <div class="table-scroll"><table class="tx-table"><thead><tr><th>Date</th><th>Category</th><th>What</th><th>Who</th><th class="num">Amount</th><th></th></tr></thead>
  <tbody>${list.length ? list.map((x) => txRow(x, data)).join('') : '<tr><td colspan="6" class="empty">No transactions match these filters.</td></tr>'}</tbody></table></div></section>`;
}

export function viewBudgets(data) {
  const byCat = spendingByCategory(data, data.month);
  const totalLimit = Object.values(data.budgets).reduce((a, b) => a + b, 0);
  const totalSpent = byCat.reduce((a, c) => a + c.spent, 0);
  return `
  <section class="hero"><h1>Monthly budgets</h1><p class="lede">November caps: ${money0(totalSpent)} spent of ${money0(totalLimit)} planned · ${money0(Math.max(0, totalLimit - totalSpent))} still inside the plan</p></section>
  <section class="budget-grid">${byCat.map((c) => {
    const limit = data.budgets[c.id] || 0;
    return `<div class="card budget-card"><div class="budget-head"><span><span class="dot" style="background:${c.color}"></span>${c.name}</span><strong>${money0(c.spent)} / ${money0(limit)}</strong></div>
    ${budgetBar(c.spent, limit)}
    <form class="budget-edit" data-form="budget" data-cat="${c.id}"><label>Monthly limit $<input type="number" name="limit" min="0" step="10" value="${limit}" required></label><button class="btn small" type="submit">Save</button></form></div>`;
  }).join('')}</section>
  <section class="card"><h2>How budgets work here</h2><p>Each category gets one cap for the month. The bar fills as spending lands; it turns red the moment a cap is passed. Change a limit any time — the new cap applies to this month only and never rewrites past months.</p></section>`;
}

export function viewMembers(data) {
  const byMember = spendingByMember(data, data.month);
  return `
  <section class="hero"><h1>The household</h1><p class="lede">${data.members.length} people share this budget · everyone’s spending is tracked separately</p></section>
  <section class="member-grid">${byMember.map((m) => `<div class="card member-card">
    <div class="avatar" style="background:${m.color}">${esc(m.name.split(' ').map((w) => w[0]).join('').slice(0, 2))}</div>
    <h2>${esc(m.name)}</h2><p class="role">${esc(m.role)}</p>
    <dl><div><dt>Spent in Nov</dt><dd>${money0(m.spent)}</dd></div><div><dt>Earned in Nov</dt><dd>${money0(m.earned)}</dd></div></dl>
    <p class="member-note">${m.earned > 0 ? `${esc(m.name.split(' ')[0])} brings in ${money0(m.earned)} this month.` : `${esc(m.name.split(' ')[0])} has no income this month — spending only.`}</p>
  </div>`).join('')}</section>
  <section class="card"><h2>Add a member</h2>
  <form class="form-grid inline" data-form="member"><label>Name<input type="text" name="name" required maxlength="40" placeholder="e.g. Grandma Rose"></label>
  <label>Role<input type="text" name="role" required maxlength="30" placeholder="e.g. Grandma"></label>
  <button class="btn primary" type="submit">Add member</button></form>
  <p class="hint">New members appear in every member and transaction picker right away.</p></section>`;
}

export function viewTools(data) {
  const bytes = (localStorage.getItem('hearth-budget-v1') || '').length;
  return `
  <section class="hero"><h1>Data &amp; tools</h1><p class="lede">Your data lives only in this browser (localStorage) — nothing leaves the device unless you export it.</p></section>
  <section class="grid-2">
    <div class="card"><h2>Export</h2><p>Download a copy of the whole household book — every transaction, budget and member.</p>
      <div class="form-actions"><button class="btn primary" data-action="export-json">Download JSON</button>
      <button class="btn" data-action="export-csv">Download CSV</button></div>
      <p class="hint">JSON restores everything with Import; CSV opens in any spreadsheet.</p></div>
    <div class="card"><h2>Import</h2><p>Bring back a JSON file you exported from Hearth.</p>
      <label class="file-label">Choose a Hearth JSON file<input type="file" data-import accept="application/json,.json"></label>
      <p class="hint" data-import-status></p></div>
  </section>
  <section class="card danger-zone"><h2>Start over</h2><p>Replace everything with the fresh November sample data — the Rivera family’s original 35 transactions, budgets and members.</p>
    <button class="btn danger" data-action="reset-data">Reset to sample data</button>
    <p class="hint">Stored data: about ${(bytes / 1024).toFixed(1)} KB in this browser · ${data.transactions.length} transactions · ${data.members.length} members.</p></section>`;
}

function download(filename, text, mime) {
  const blob = new Blob([text], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function toCsv(data) {
  const head = 'date,type,category,member,note,amount';
  const rows = data.transactions.map((t) => [t.date, t.type, t.category, t.member, `"${t.note.replace(/"/g, '""')}"`, t.amount.toFixed(2)].join(','));
  return [head, ...rows].join('\n');
}

export function wireView(root, data, rerender, save) {
  root.querySelectorAll('form[data-form="tx"]').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      const amount = Number(fd.get('amount'));
      if (!Number.isFinite(amount) || amount <= 0) return;
      const editing = String(fd.get('editing') || '');
      const rec = { date: String(fd.get('date')), type: String(fd.get('type')), category: String(fd.get('category')), member: String(fd.get('member')), note: String(fd.get('note')).trim(), amount };
      if (editing) {
        const i = data.transactions.findIndex((t) => t.id === editing);
        if (i >= 0) data.transactions[i] = { ...data.transactions[i], ...rec };
        editingId = null;
      } else {
        data.transactions.push({ id: 't' + Date.now().toString(36), ...rec });
      }
      save(); rerender();
    });
  });
  root.querySelectorAll('form[data-form="budget"]').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const limit = Number(new FormData(form).get('limit'));
      if (Number.isFinite(limit) && limit >= 0) { data.budgets[form.dataset.cat] = limit; save(); rerender(); }
    });
  });
  root.querySelectorAll('form[data-form="member"]').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      const name = String(fd.get('name')).trim();
      const role = String(fd.get('role')).trim();
      if (!name || !role) return;
      const palette = ['#2f6f5e', '#c1666b', '#3e7cb1', '#7b5ea7', '#e0a458', '#5b8c5a'];
      data.members.push({ id: 'm' + Date.now().toString(36), name, role, color: palette[data.members.length % palette.length] });
      save(); rerender();
    });
  });
  root.querySelectorAll('[data-filter]').forEach((el) => {
    el.addEventListener('input', () => { filters[el.dataset.filter] = el.value; rerender(); });
    el.addEventListener('change', () => { filters[el.dataset.filter] = el.value; rerender(); });
  });
  root.querySelectorAll('[data-action]').forEach((el) => {
    el.addEventListener('click', () => {
      const a = el.dataset.action;
      if (a === 'tx-delete') {
        data.transactions = data.transactions.filter((t) => t.id !== el.dataset.id);
        save(); rerender();
      } else if (a === 'tx-edit') {
        editingId = el.dataset.id;
        rerender();
        document.getElementById('tx-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else if (a === 'tx-cancel-edit') {
        editingId = null; rerender();
      } else if (a === 'export-json') {
        download('hearth-budget-nov-2026.json', JSON.stringify(data, null, 2), 'application/json');
      } else if (a === 'export-csv') {
        download('hearth-budget-nov-2026.csv', toCsv(data), 'text/csv');
      } else if (a === 'reset-data') {
        if (window.confirm('Reset everything to the sample data? Your current transactions will be replaced.')) {
          const fresh = window.__hearthReset();
          Object.assign(data, fresh);
          save(); rerender();
        }
      }
    });
  });
  root.querySelectorAll('[data-import]').forEach((el) => {
    el.addEventListener('change', async () => {
      const file = el.files?.[0];
      const status = root.querySelector('[data-import-status]');
      if (!file) return;
      try {
        const parsed = JSON.parse(await file.text());
        if (!parsed || !Array.isArray(parsed.transactions) || !parsed.budgets || !Array.isArray(parsed.members)) throw new Error('not a Hearth file');
        Object.assign(data, parsed);
        save(); rerender();
        if (status) status.textContent = `Imported ${parsed.transactions.length} transactions from ${file.name}.`;
      } catch {
        if (status) status.textContent = 'That file is not a Hearth JSON export — nothing was changed.';
      }
      el.value = '';
    });
  });
}
