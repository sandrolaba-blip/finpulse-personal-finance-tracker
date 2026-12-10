const State = {
  categories: [],
  transactions: [],
  goals: [],
  analytics: null,
};

// Format money nicely
function formatMoney(amount) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(Number(amount || 0));
}

// Escape HTML to prevent XSS
function escapeHtml(str) {
  if (!str) return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Toast Notification
function showToast(message, isError = false) {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.className = `toast ${isError ? 'error' : ''}`;
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => {
    toast.classList.add('hidden');
  }, 3200);
}

// Modal Controls
function openModal(id) {
  document.getElementById(id).classList.remove('hidden');
}

function closeModal(id) {
  document.getElementById(id).classList.add('hidden');
}

// Navigation / View Switching
function switchView(viewName) {
  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.view === viewName);
  });
  document.querySelectorAll('.view-section').forEach((sec) => {
    sec.classList.toggle('active', sec.id === `view-${viewName}`);
  });

  const titles = {
    dashboard: ['Financial Overview', 'Real-time cash flow, budgets, and savings progress'],
    transactions: ['Transaction History', 'Search, filter, sort, and manage every transaction'],
    goals: ['Savings Goals', 'Track milestones and allocate funds toward your targets'],
    analytics: ['Financial Analytics', 'Deep dive into spending habits and net worth trends'],
  };

  document.getElementById('pageTitle').textContent = titles[viewName][0];
  document.getElementById('pageSubtitle').textContent = titles[viewName][1];
  document.getElementById('sidebar').classList.remove('open');
}

// Populate Category Dropdowns
function renderCategoryDropdowns() {
  const filterSelect = document.getElementById('filterCategory');
  const modalSelect = document.getElementById('txCategory');

  filterSelect.innerHTML = '<option value="">All Categories</option>';
  modalSelect.innerHTML = '';

  State.categories.forEach((cat) => {
    const opt1 = document.createElement('option');
    opt1.value = cat.id;
    opt1.textContent = cat.name;
    filterSelect.appendChild(opt1);

    const opt2 = document.createElement('option');
    opt2.value = cat.id;
    opt2.textContent = cat.name;
    modalSelect.appendChild(opt2);
  });
}

// Render KPI Summary Cards
function renderKPIs() {
  if (!State.analytics) return;
  const { totalBalance, totalIncome, totalExpenses, totalSavings } = State.analytics.summary;
  document.getElementById('kpiBalance').textContent = formatMoney(totalBalance);
  document.getElementById('kpiIncome').textContent = formatMoney(totalIncome);
  document.getElementById('kpiExpenses').textContent = formatMoney(totalExpenses);
  document.getElementById('kpiSavings').textContent = formatMoney(totalSavings);
}

// Render Dashboard Recent Transactions (Top 6)
function renderRecentTransactions(list) {
  const tbody = document.getElementById('recentTransactionsBody');
  const recent = list.slice(0, 6);

  if (recent.length === 0) {
    tbody.innerHTML = '<tr><td colspan="4" class="empty-state">No transactions recorded yet.</td></tr>';
    return;
  }

  tbody.innerHTML = recent
    .map(
      (tx) => `
      <tr>
        <td>
          <div class="tx-title-main">${escapeHtml(tx.title)}</div>
          ${tx.description ? `<div class="tx-desc-sub">${escapeHtml(tx.description)}</div>` : ''}
        </td>
        <td>
          <span class="cat-pill">
            <span class="cat-dot" style="background:${tx.category_color}"></span>
            ${escapeHtml(tx.category_name)}
          </span>
        </td>
        <td>${tx.transaction_date}</td>
        <td class="text-right ${tx.type === 'income' ? 'text-income' : 'text-expense'}" style="font-weight:700;">
          ${tx.type === 'income' ? '+' : '-'}${formatMoney(tx.amount)}
        </td>
      </tr>
    `
    )
    .join('');
}

// Render Full Filtered Transactions Table
function renderAllTransactions(list) {
  const tbody = document.getElementById('allTransactionsBody');

  if (list.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" class="empty-state">No matching transactions found.</td></tr>';
    return;
  }

  tbody.innerHTML = list
    .map(
      (tx) => `
      <tr>
        <td>
          <div class="tx-title-main">${escapeHtml(tx.title)}</div>
          ${tx.description ? `<div class="tx-desc-sub">${escapeHtml(tx.description)}</div>` : ''}
        </td>
        <td>
          <span class="cat-pill">
            <span class="cat-dot" style="background:${tx.category_color}"></span>
            ${escapeHtml(tx.category_name)}
          </span>
        </td>
        <td>
          <span class="kpi-badge ${tx.type === 'income' ? 'badge-income' : 'badge-expense'}">
            ${tx.type.toUpperCase()}
          </span>
        </td>
        <td>${tx.transaction_date}</td>
        <td class="text-right ${tx.type === 'income' ? 'text-income' : 'text-expense'}" style="font-weight:700;">
          ${tx.type === 'income' ? '+' : '-'}${formatMoney(tx.amount)}
        </td>
        <td class="text-right">
          <button class="btn-edit-ghost" onclick="openEditTransaction(${tx.id})">Edit</button>
          <button class="btn-danger-ghost" onclick="handleDeleteTransaction(${tx.id})">Delete</button>
        </td>
      </tr>
    `
    )
    .join('');
}

// Render Savings Goals (both Dashboard compact & Full Goals view)
function renderGoals() {
  const dashList = document.getElementById('dashboardGoalsList');
  const fullGrid = document.getElementById('fullGoalsGrid');

  if (State.goals.length === 0) {
    dashList.innerHTML = '<p class="empty-state">No savings goals yet. Click "+ Savings Goal" to start.</p>';
    fullGrid.innerHTML = '<p class="empty-state">No savings goals created yet.</p>';
    return;
  }

  dashList.innerHTML = State.goals
    .slice(0, 4)
    .map((g) => {
      const pct = Math.min(100, Math.round((g.current_amount / g.target_amount) * 100));
      return `
        <div>
          <div class="goal-amounts" style="margin-bottom:0.35rem;">
            <span>${escapeHtml(g.name)}</span>
            <span>${pct}% (${formatMoney(g.current_amount)} / ${formatMoney(g.target_amount)})</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill" style="width:${pct}%; background:${g.color};"></div>
          </div>
        </div>
      `;
    })
    .join('');

  fullGrid.innerHTML = State.goals
    .map((g) => {
      const pct = Math.min(100, Math.round((g.current_amount / g.target_amount) * 100));
      return `
        <div class="goal-card">
          <div class="goal-top">
            <div>
              <div class="goal-name">${escapeHtml(g.name)}</div>
              <div class="goal-deadline">${g.deadline ? `Target Date: ${g.deadline}` : 'No deadline set'}</div>
            </div>
            <span class="kpi-badge badge-savings">${pct}%</span>
          </div>
          <div class="goal-amounts">
            <span>Saved: ${formatMoney(g.current_amount)}</span>
            <span>Goal: ${formatMoney(g.target_amount)}</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill" style="width:${pct}%; background:${g.color};"></div>
          </div>
          <div class="goal-actions">
            <button class="btn btn-primary btn-sm" onclick="openDepositModal(${g.id}, '${escapeHtml(g.name)}')">
              + Update Saved
            </button>
            <button class="btn-danger-ghost" onclick="handleDeleteGoal(${g.id})">Delete</button>
          </div>
        </div>
      `;
    })
    .join('');
}

// Fetch filtered transactions from backend
async function loadFilteredTransactions() {
  const sortRaw = document.getElementById('filterSort').value.split(':');
  const filters = {
    search: document.getElementById('filterSearch').value,
    type: document.getElementById('filterType').value,
    category_id: document.getElementById('filterCategory').value,
    start_date: document.getElementById('filterStartDate').value,
    end_date: document.getElementById('filterEndDate').value,
    sort_by: sortRaw[0],
    order: sortRaw[1],
  };

  const filtered = await API.getTransactions(filters);
  State.transactions = filtered;
  renderAllTransactions(filtered);
}

// Master Refresh Function
async function refreshDashboardData() {
  try {
    const [analytics, allRecent, goals] = await Promise.all([
      API.getAnalytics(),
      API.getTransactions({ sort_by: 'transaction_date', order: 'DESC' }),
      API.getGoals(),
    ]);

    State.analytics = analytics;
    State.goals = goals;

    renderKPIs();
    renderRecentTransactions(allRecent);
    renderGoals();
    ChartsManager.renderAll(analytics);
    await loadFilteredTransactions();
  } catch (err) {
    showToast(err.message, true);
  }
}

// Open Add Transaction Modal
function openAddTransactionModal() {
  document.getElementById('txModalTitle').textContent = 'Add Transaction';
  document.getElementById('txSubmitBtn').textContent = 'Save Transaction';
  document.getElementById('txId').value = '';
  document.getElementById('transactionForm').reset();
  document.getElementById('txDate').value = new Date().toISOString().split('T')[0];
  openModal('transactionModal');
}

// Open Edit Transaction Modal
window.openEditTransaction = function (id) {
  const tx = State.transactions.find((t) => t.id === id);
  if (!tx) return;

  document.getElementById('txModalTitle').textContent = 'Edit Transaction';
  document.getElementById('txSubmitBtn').textContent = 'Update Transaction';
  document.getElementById('txId').value = tx.id;
  document.querySelector(`input[name="txType"][value="${tx.type}"]`).checked = true;
  document.getElementById('txTitle').value = tx.title;
  document.getElementById('txAmount').value = tx.amount;
  document.getElementById('txDate').value = tx.transaction_date;
  document.getElementById('txCategory').value = tx.category_id;
  document.getElementById('txDescription').value = tx.description || '';

  openModal('transactionModal');
};

// Delete Transaction
window.handleDeleteTransaction = async function (id) {
  if (!confirm('Are you sure you want to delete this transaction?')) return;
  try {
    await API.deleteTransaction(id);
    showToast('Transaction deleted');
    await refreshDashboardData();
  } catch (err) {
    showToast(err.message, true);
  }
};

// Open Savings Deposit Modal
window.openDepositModal = function (id, name) {
  document.getElementById('depositGoalId').value = id;
  document.getElementById('depositModalTitle').textContent = `Update: ${name}`;
  document.getElementById('depositForm').reset();
  openModal('depositModal');
};

// Delete Savings Goal
window.handleDeleteGoal = async function (id) {
  if (!confirm('Delete this savings goal?')) return;
  try {
    await API.deleteGoal(id);
    showToast('Savings goal deleted');
    await refreshDashboardData();
  } catch (err) {
    showToast(err.message, true);
  }
};

// Initialize Application
document.addEventListener('DOMContentLoaded', async () => {
  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.addEventListener('click', () => switchView(btn.dataset.view));
  });

  document.querySelectorAll('[data-nav-target]').forEach((btn) => {
    btn.addEventListener('click', () => switchView(btn.dataset.navTarget));
  });

  document.getElementById('mobileMenuBtn').addEventListener('click', () => {
    document.getElementById('sidebar').classList.toggle('open');
  });

  document.getElementById('openTxModalBtn').addEventListener('click', openAddTransactionModal);
  document.getElementById('sidebarAddTxBtn').addEventListener('click', openAddTransactionModal);
  document.getElementById('openGoalModalBtn').addEventListener('click', () => {
    document.getElementById('goalForm').reset();
    openModal('goalModal');
  });
  document.getElementById('goalsViewAddBtn').addEventListener('click', () => {
    document.getElementById('goalForm').reset();
    openModal('goalModal');
  });

  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', () => closeModal(btn.dataset.closeModal));
  });

  document.getElementById('transactionForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('txId').value;
    const payload = {
      type: document.querySelector('input[name="txType"]:checked').value,
      title: document.getElementById('txTitle').value,
      amount: parseFloat(document.getElementById('txAmount').value),
      transaction_date: document.getElementById('txDate').value,
      category_id: parseInt(document.getElementById('txCategory').value, 10),
      description: document.getElementById('txDescription').value,
    };

    try {
      if (id) {
        await API.updateTransaction(id, payload);
        showToast('Transaction updated!');
      } else {
        await API.createTransaction(payload);
        showToast('Transaction added!');
      }
      closeModal('transactionModal');
      await refreshDashboardData();
    } catch (err) {
      showToast(err.message, true);
    }
  });

  document.getElementById('goalForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const payload = {
      name: document.getElementById('goalName').value,
      target_amount: parseFloat(document.getElementById('goalTarget').value),
      current_amount: parseFloat(document.getElementById('goalCurrent').value || 0),
      deadline: document.getElementById('goalDeadline').value || null,
      color: document.getElementById('goalColor').value,
    };

    try {
      await API.createGoal(payload);
      showToast('Savings goal created!');
      closeModal('goalModal');
      await refreshDashboardData();
    } catch (err) {
      showToast(err.message, true);
    }
  });

  document.getElementById('depositForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('depositGoalId').value;
    const mode = document.getElementById('depositMode').value;
    const amount = parseFloat(document.getElementById('depositAmount').value);

    const payload = mode === 'add' ? { add_amount: amount } : { current_amount: amount };

    try {
      await API.updateGoal(id, payload);
      showToast('Savings progress updated!');
      closeModal('depositModal');
      await refreshDashboardData();
    } catch (err) {
      showToast(err.message, true);
    }
  });

  ['filterSearch', 'filterType', 'filterCategory', 'filterStartDate', 'filterEndDate', 'filterSort'].forEach(
    (id) => {
      const el = document.getElementById(id);
      el.addEventListener(id === 'filterSearch' ? 'input' : 'change', loadFilteredTransactions);
    }
  );

  document.getElementById('resetFiltersBtn').addEventListener('click', () => {
    document.getElementById('filterSearch').value = '';
    document.getElementById('filterType').value = '';
    document.getElementById('filterCategory').value = '';
    document.getElementById('filterStartDate').value = '';
    document.getElementById('filterEndDate').value = '';
    document.getElementById('filterSort').value = 'transaction_date:DESC';
    loadFilteredTransactions();
  });

  try {
    State.categories = await API.getCategories();
    renderCategoryDropdowns();
    await refreshDashboardData();
  } catch (err) {
    showToast('Failed to connect to server/database. Check your .env setup.', true);
  }
});
