const STORAGE_KEY = 'household-finance-data-v1';

const state = {
  incomes: [],
  expenses: [],
};

const selectedMonthInput = document.getElementById('selectedMonth');
const incomeForm = document.getElementById('incomeForm');
const expenseForm = document.getElementById('expenseForm');
const incomeList = document.getElementById('incomeList');
const expenseList = document.getElementById('expenseList');
const totalIncomeEl = document.getElementById('totalIncome');
const totalExpensesEl = document.getElementById('totalExpenses');
const netBalanceEl = document.getElementById('netBalance');
const savingsRateEl = document.getElementById('savingsRate');
const statusBadge = document.getElementById('statusBadge');
const statusMessage = document.getElementById('statusMessage');
const tipsList = document.getElementById('tipsList');
const resetButton = document.getElementById('resetData');
const incomeMonthInput = document.getElementById('incomeMonth');
const expenseMonthInput = document.getElementById('expenseMonth');

function init() {
  loadState();
  const currentMonth = getCurrentMonth();
  selectedMonthInput.value = currentMonth;
  incomeMonthInput.value = currentMonth;
  expenseMonthInput.value = currentMonth;
  updateUI();
}

function getCurrentMonth() {
  const now = new Date();
  const month = `${now.getMonth() + 1}`.padStart(2, '0');
  return `${now.getFullYear()}-${month}`;
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return;
    }

    const parsed = JSON.parse(raw);
    state.incomes = Array.isArray(parsed.incomes) ? parsed.incomes : [];
    state.expenses = Array.isArray(parsed.expenses) ? parsed.expenses : [];
  } catch (error) {
    console.error('Failed to load finance data:', error);
    localStorage.removeItem(STORAGE_KEY);
  }
}

function saveState() {
  const payload = JSON.stringify(state);
  localStorage.setItem(STORAGE_KEY, payload);
}

function formatCurrency(amount) {
  return new Intl.NumberFormat('tr-TR', {
    style: 'currency',
    currency: 'TRY',
    minimumFractionDigits: 2,
  }).format(amount);
}

function createListItem(item, type) {
  const li = document.createElement('li');
  li.className = 'list-item';
  li.innerHTML = `
    <div>
      <strong>${item.label}</strong>
      <div class="badge">${formatCurrency(item.amount)}</div>
    </div>
    <button type="button" class="delete-button" aria-label="Remove ${type}" data-id="${item.id}" data-type="${type}">
      Remove
    </button>
  `;
  return li;
}

function renderList(items, listElement, type) {
  listElement.innerHTML = '';
  if (items.length === 0) {
    const emptyState = document.createElement('li');
    emptyState.className = 'list-item';
    emptyState.innerHTML = '<span>No entries yet.</span>';
    listElement.appendChild(emptyState);
    return;
  }

  const fragment = document.createDocumentFragment();
  items.forEach((item) => {
    const listItem = createListItem(item, type);
    fragment.appendChild(listItem);
  });
  listElement.appendChild(fragment);
}

function calculateSummary(items) {
  return items.reduce((total, item) => total + item.amount, 0);
}

function determineStatus(totalIncome, totalExpenses) {
  if (totalIncome === 0 && totalExpenses === 0) {
    return {
      status: 'No data',
      type: 'neutral',
      message: 'Add income and expenses to see a personalized assessment.',
      tips: ['Enter income and expenses for the selected month to generate insights.'],
    };
  }

  if (totalIncome === 0) {
    return {
      status: 'High Risk',
      type: 'deficit',
      message: 'No income recorded. Review the month selection or add known income items.',
      tips: [
        'Confirm the selected month is correct.',
        'Capture every income source, including freelance work or rent.',
      ],
    };
  }

  const net = totalIncome - totalExpenses;
  const savingsRate = net / totalIncome;

  if (net >= totalIncome * 0.2) {
    return {
      status: 'Healthy Surplus',
      type: 'surplus',
      message: 'This customer is saving at least 20% of their income. Consider building a larger emergency fund or investing.',
      tips: [
        'Discuss long-term goals such as investing or early debt repayment.',
        'Validate that emergency savings cover 3-6 months of expenses.',
      ],
    };
  }

  if (net >= 0) {
    return {
      status: 'Stable Balance',
      type: 'balanced',
      message: 'Income covers expenses, but savings are below 20%. Explore ways to boost savings.',
      tips: [
        'Review discretionary expenses that can be optimized.',
        'Set an automatic transfer toward savings at the beginning of each month.',
      ],
    };
  }

  const absoluteDeficit = Math.abs(net);
  const deficitShare = absoluteDeficit / totalIncome;

  let message = 'Expenses exceed income this month. Immediate adjustments are recommended.';
  if (deficitShare > 0.5) {
    message = 'Expenses are significantly higher than income. Urgent intervention is needed to avoid cash flow issues.';
  }

  return {
    status: 'Deficit',
    type: 'deficit',
    message,
    tips: [
      'Prioritize essential expenses and freeze non-critical spending.',
      'Check for short-term financing needs or overdue debts.',
      'Create a plan to increase income, even temporarily, to cover the gap.',
    ],
  };
}

function applyStatus(statusInfo) {
  statusBadge.textContent = statusInfo.status;
  statusMessage.textContent = statusInfo.message;

  statusBadge.classList.remove('status--surplus', 'status--balanced', 'status--deficit');
  if (statusInfo.type === 'surplus') {
    statusBadge.classList.add('status--surplus');
  } else if (statusInfo.type === 'balanced') {
    statusBadge.classList.add('status--balanced');
  } else if (statusInfo.type === 'deficit') {
    statusBadge.classList.add('status--deficit');
  }

  renderTips(statusInfo.tips || []);
}

function renderTips(tips) {
  tipsList.innerHTML = '';
  tips.forEach((tip) => {
    const li = document.createElement('li');
    li.textContent = tip;
    tipsList.appendChild(li);
  });
}

function updateUI() {
  const selectedMonth = selectedMonthInput.value;

  const incomeItems = state.incomes.filter((item) => item.month === selectedMonth);
  const expenseItems = state.expenses.filter((item) => item.month === selectedMonth);

  renderList(incomeItems, incomeList, 'income');
  renderList(expenseItems, expenseList, 'expense');

  const totalIncome = calculateSummary(incomeItems);
  const totalExpenses = calculateSummary(expenseItems);
  const net = totalIncome - totalExpenses;
  const savingsRate = totalIncome > 0 ? net / totalIncome : 0;

  totalIncomeEl.textContent = formatCurrency(totalIncome);
  totalExpensesEl.textContent = formatCurrency(totalExpenses);
  netBalanceEl.textContent = formatCurrency(net);
  savingsRateEl.textContent = `${(savingsRate * 100).toFixed(1)}%`;

  const statusInfo = determineStatus(totalIncome, totalExpenses);
  applyStatus(statusInfo);
}

function createEntry({ label, amount, month }) {
  return {
    id: `${Date.now()}-${Math.floor(Math.random() * 100000)}`,
    label,
    amount,
    month,
  };
}

function handleIncomeSubmit(event) {
  event.preventDefault();
  const formData = new FormData(incomeForm);
  const label = formData.get('incomeSource').trim();
  const amount = Number(formData.get('incomeAmount'));
  const month = formData.get('incomeMonth');

  if (!label || isNaN(amount) || amount <= 0 || !month) {
    return;
  }

  const entry = createEntry({ label, amount, month });
  state.incomes.push(entry);
  saveState();

  if (selectedMonthInput.value !== month) {
    selectedMonthInput.value = month;
  }

  updateUI();
  incomeForm.reset();
  incomeMonthInput.value = selectedMonthInput.value;
}

function handleExpenseSubmit(event) {
  event.preventDefault();
  const formData = new FormData(expenseForm);
  const label = formData.get('expenseCategory').trim();
  const amount = Number(formData.get('expenseAmount'));
  const month = formData.get('expenseMonth');

  if (!label || isNaN(amount) || amount <= 0 || !month) {
    return;
  }

  const entry = createEntry({ label, amount, month });
  state.expenses.push(entry);
  saveState();

  if (selectedMonthInput.value !== month) {
    selectedMonthInput.value = month;
  }

  updateUI();
  expenseForm.reset();
  expenseMonthInput.value = selectedMonthInput.value;
}

function handleListClick(event) {
  const button = event.target.closest('.delete-button');
  if (!button) {
    return;
  }

  const id = button.dataset.id;
  const type = button.dataset.type;

  if (type === 'income') {
    state.incomes = state.incomes.filter((item) => item.id !== id);
  } else if (type === 'expense') {
    state.expenses = state.expenses.filter((item) => item.id !== id);
  }

  saveState();
  updateUI();
}

function handleMonthChange(event) {
  const month = event.target.value;
  if (!month) {
    return;
  }

  incomeMonthInput.value = month;
  expenseMonthInput.value = month;
  updateUI();
}

function handleReset() {
  const confirmation = window.confirm('This will remove all stored data. Continue?');
  if (!confirmation) {
    return;
  }

  state.incomes = [];
  state.expenses = [];
  saveState();
  updateUI();
}

init();

incomeForm.addEventListener('submit', handleIncomeSubmit);
expenseForm.addEventListener('submit', handleExpenseSubmit);
incomeList.addEventListener('click', handleListClick);
expenseList.addEventListener('click', handleListClick);
selectedMonthInput.addEventListener('change', handleMonthChange);
resetButton.addEventListener('click', handleReset);
