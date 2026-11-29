// Hearth — router + bootstrap. Hash routes, one page per section:
// #/ dashboard · #/transactions · #/budgets · #/members · #/tools
import { loadStore, resetStore, saveStore } from './data.js';
import { viewDashboard, viewTransactions, viewBudgets, viewMembers, viewTools, wireView } from './views.js';

const ROUTES = {
  '/': { title: 'Dashboard', render: viewDashboard },
  '/transactions': { title: 'Transactions', render: viewTransactions },
  '/budgets': { title: 'Budgets', render: viewBudgets },
  '/members': { title: 'Members', render: viewMembers },
  '/tools': { title: 'Data & Tools', render: viewTools },
};

let data = loadStore();
window.__hearthReset = () => resetStore();

const view = document.getElementById('view');
const nav = document.getElementById('nav');

function route() {
  const hash = location.hash.replace(/^#/, '') || '/';
  const key = ROUTES[hash] ? hash : '/';
  return { key, ...ROUTES[key] };
}

function render() {
  const { key, title, render: renderFn } = route();
  document.title = `${title} — Hearth · Household Budget`;
  view.innerHTML = renderFn(data);
  wireView(view, data, render, () => saveStore(data));
  nav.querySelectorAll('a').forEach((a) => {
    a.classList.toggle('active', a.getAttribute('href') === '#' + key);
    if (a.getAttribute('href') === '#' + key) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', render);
render();
