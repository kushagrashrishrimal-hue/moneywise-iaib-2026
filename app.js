(() => {
  'use strict';

  const STORAGE_KEY = 'moneywise_entries_v1';
  const GOAL_STORAGE_KEY = 'moneywise_goal_v1';
  const BUDGET_STORAGE_KEY = 'moneywise_budget_v1';

  const CHART_COLORS = [
    '#0f766e',
    '#d97706',
    '#2563eb',
    '#dc2626',
    '#7c3aed',
    '#059669',
    '#db2777',
    '#4b5563',
  ];

  // Entry form elements
  const formCard = document.querySelector('.form-card');
  const formHeading = document.getElementById('add-entry-heading');
  const formSubtitle = document.getElementById('form-subtitle');
  const form = document.getElementById('entry-form');
  const dateInput = document.getElementById('entry-date');
  const typeRadios = Array.from(form.querySelectorAll('input[name="type"]'));
  const typeFieldset = form.querySelector('.fieldset-group');
  const categorySelect = document.getElementById('entry-category');
  const amountInput = document.getElementById('entry-amount');
  const noteInput = document.getElementById('entry-note');
  const submitBtn = document.getElementById('submit-btn');
  const cancelEditBtn = document.getElementById('cancel-edit-btn');

  // Dashboard & Goal elements (F5)
  const totalReceivedEl = document.getElementById('total-received');
  const totalSpentEl = document.getElementById('total-spent');
  const currentBalanceEl = document.getElementById('current-balance');
  const goalForm = document.getElementById('goal-form');
  const goalAmountInput = document.getElementById('goal-amount');
  const goalDateInput = document.getElementById('goal-date');
  const clearGoalBtn = document.getElementById('clear-goal-btn');
  const goalProgressLabel = document.getElementById('goal-progress-label');
  const goalProgressPct = document.getElementById('goal-progress-pct');
  const goalProgressTrack = document.getElementById('goal-progress-track');
  const goalProgressFill = document.getElementById('goal-progress-fill');
  const goalRemainingText = document.getElementById('goal-remaining-text');
  const chartEmpty = document.getElementById('chart-empty');
  const chartContent = document.getElementById('chart-content');
  const categoryDonut = document.getElementById('category-donut');
  const donutCenterTotal = document.getElementById('donut-center-total');
  const chartLegend = document.getElementById('chart-legend');

  // Optional Bonus: Monthly Budget elements
  const budgetForm = document.getElementById('budget-form');
  const budgetAmountInput = document.getElementById('budget-amount');
  const clearBudgetBtn = document.getElementById('clear-budget-btn');
  const budgetProgressLabel = document.getElementById('budget-progress-label');
  const budgetProgressPct = document.getElementById('budget-progress-pct');
  const budgetProgressTrack = document.getElementById('budget-progress-track');
  const budgetProgressFill = document.getElementById('budget-progress-fill');
  const budgetStatusText = document.getElementById('budget-status-text');

  // Smart Alerts elements (F6)
  const alertGoalCard = document.getElementById('alert-goal');
  const alertGoalText = document.getElementById('alert-goal-text');
  const alertCategoryCard = document.getElementById('alert-category');
  const alertCategoryText = document.getElementById('alert-category-text');

  // Filter & History elements (F2, F3, F4)
  const filterKeywordInput = document.getElementById('filter-keyword');
  const filterCategorySelect = document.getElementById('filter-category');
  const filterStartInput = document.getElementById('filter-start');
  const filterEndInput = document.getElementById('filter-end');
  const thisWeekBtn = document.getElementById('this-week-btn');
  const resetFiltersBtn = document.getElementById('reset-filters-btn');
  const historyList = document.getElementById('history-list');
  const historyEmpty = document.getElementById('history-empty');
  const emptyTitleEl = document.getElementById('empty-title');
  const emptyDescEl = document.getElementById('empty-desc');
  const entryCountEl = document.getElementById('entry-count');
  const loadSampleBtn = document.getElementById('load-sample-btn');
  const statusBanner = document.getElementById('status-banner');
  const srAnnouncer = document.getElementById('sr-announcer');

  const inrFormatter = new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });

  const dateFormatter = new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  let entries = loadEntries();
  let goal = loadGoal();
  let monthlyBudget = loadBudget();
  let editingId = null;

  /**
   * Formats a local Date object as YYYY-MM-DD without UTC offset drift.
   */
  function formatLocalYMD(dateObj) {
    const year = dateObj.getFullYear();
    const month = String(dateObj.getMonth() + 1).padStart(2, '0');
    const day = String(dateObj.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  /**
   * Formats a numeric rupee amount cleanly, keeping minus sign before ₹.
   */
  function formatRupees(value) {
    const absFormatted = inrFormatter.format(Math.abs(value));
    return value < 0 ? `-₹${absFormatted}` : `₹${absFormatted}`;
  }

  /**
   * Returns the strict "This week" range: last 7 days including today and 6 days before it.
   */
  function getThisWeekRange() {
    const today = new Date();
    const start = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 6);
    return {
      start: formatLocalYMD(start),
      end: formatLocalYMD(today),
    };
  }

  /**
   * Checks whether a YYYY-MM-DD string represents a real calendar date.
   */
  function isValidCalendarDate(dateStr) {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr);
    if (!match) return false;

    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);

    if (year < 1900 || year > 2100) return false;
    if (month < 1 || month > 12) return false;

    const isLeapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
    const daysInMonth = [31, isLeapYear ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    if (day < 1 || day > daysInMonth[month - 1]) return false;

    const parsed = new Date(year, month - 1, day);
    return (
      parsed.getFullYear() === year &&
      parsed.getMonth() === month - 1 &&
      parsed.getDate() === day
    );
  }

  /**
   * Returns calendar days from today (local midnight) to target YYYY-MM-DD.
   */
  function getDaysRemaining(targetDateStr) {
    const now = new Date();
    const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const [year, month, day] = targetDateStr.split('-').map(Number);
    const targetMidnight = new Date(year, month - 1, day);
    return Math.round((targetMidnight.getTime() - todayMidnight.getTime()) / 86400000);
  }

  /**
   * Shows or clears an inline error for a control or fieldset.
   */
  function setFieldError(targetEl, errorId, message) {
    const errorEl = document.getElementById(errorId);
    if (!errorEl) return;

    const hasError = Boolean(message);
    errorEl.textContent = message || '';
    errorEl.hidden = !hasError;

    if (targetEl.tagName === 'FIELDSET') {
      typeRadios.forEach((radio) => {
        radio.setAttribute('aria-invalid', hasError ? 'true' : 'false');
      });
    } else {
      targetEl.setAttribute('aria-invalid', hasError ? 'true' : 'false');
      const currentIds = (targetEl.getAttribute('aria-describedby') || '')
        .split(/\s+/)
        .filter((id) => id && id !== errorId);
      if (hasError) currentIds.push(errorId);
      if (currentIds.length) {
        targetEl.setAttribute('aria-describedby', currentIds.join(' '));
      } else {
        targetEl.removeAttribute('aria-describedby');
      }
    }
  }

  function clearAllEntryErrors() {
    setFieldError(dateInput, 'date-error', '');
    setFieldError(typeFieldset, 'type-error', '');
    setFieldError(categorySelect, 'category-error', '');
    setFieldError(amountInput, 'amount-error', '');
  }

  function getDateValidationMessage(inputEl, emptyMsg) {
    if (inputEl.validity.badInput) {
      return 'That calendar date does not exist (for example, Feb 30). Please enter a valid date.';
    }
    const val = inputEl.value.trim();
    if (!val) return emptyMsg;
    if (!isValidCalendarDate(val)) return 'Please enter a valid calendar date.';
    return '';
  }

  function getAmountValidationMessage(inputEl, emptyMsg) {
    const raw = inputEl.value.trim();
    if (!raw) return emptyMsg;
    if (!/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(raw)) {
      return 'Please enter a valid number (for example, 150 or 49.50).';
    }
    const num = Number(raw);
    if (!Number.isFinite(num)) {
      return 'Please enter a valid finite number.';
    }
    if (num <= 0) {
      return 'Amount must be greater than ₹0.';
    }
    if (Math.round(num * 100) / 100 <= 0) {
      return 'Amount must be at least ₹0.01.';
    }
    return '';
  }

  function validateType() {
    const selected = typeRadios.some((radio) => radio.checked);
    return selected ? '' : 'Please choose Money In or Money Out.';
  }

  function validateCategory() {
    return categorySelect.value.trim() ? '' : 'Please select a category.';
  }

  function validateChecks(checks) {
    let firstInvalidFocusEl = null;
    checks.forEach(({ el, errorId, msg, focusEl }) => {
      setFieldError(el, errorId, msg);
      if (msg && !firstInvalidFocusEl) {
        firstInvalidFocusEl = focusEl;
      }
    });
    if (firstInvalidFocusEl) {
      firstInvalidFocusEl.focus();
      return false;
    }
    return true;
  }

  function validateEntryForm() {
    return validateChecks([
      {
        el: dateInput,
        errorId: 'date-error',
        msg: getDateValidationMessage(dateInput, 'Please choose a date.'),
        focusEl: dateInput,
      },
      {
        el: typeFieldset,
        errorId: 'type-error',
        msg: validateType(),
        focusEl: typeRadios[0],
      },
      {
        el: categorySelect,
        errorId: 'category-error',
        msg: validateCategory(),
        focusEl: categorySelect,
      },
      {
        el: amountInput,
        errorId: 'amount-error',
        msg: getAmountValidationMessage(amountInput, 'Please enter an amount in ₹.'),
        focusEl: amountInput,
      },
    ]);
  }

  function validateGoalForm() {
    return validateChecks([
      {
        el: goalAmountInput,
        errorId: 'goal-amount-error',
        msg: getAmountValidationMessage(goalAmountInput, 'Please enter a target amount in ₹.'),
        focusEl: goalAmountInput,
      },
      {
        el: goalDateInput,
        errorId: 'goal-date-error',
        msg: getDateValidationMessage(goalDateInput, 'Please choose a target date.'),
        focusEl: goalDateInput,
      },
    ]);
  }

  function loadEntries() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveEntries(list) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch {
      // Ignore storage quota/access errors so the in-memory UI keeps working
    }
  }

  function loadGoal() {
    try {
      const raw = localStorage.getItem(GOAL_STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (
        parsed &&
        typeof parsed.amount === 'number' &&
        parsed.amount > 0 &&
        typeof parsed.date === 'string' &&
        isValidCalendarDate(parsed.date)
      ) {
        return parsed;
      }
      return null;
    } catch {
      return null;
    }
  }

  function saveGoal(goalObj) {
    try {
      if (goalObj) {
        localStorage.setItem(GOAL_STORAGE_KEY, JSON.stringify(goalObj));
      } else {
        localStorage.removeItem(GOAL_STORAGE_KEY);
      }
    } catch {
      // Ignore storage quota/access errors so the in-memory UI keeps working
    }
  }

  function loadBudget() {
    try {
      const raw = localStorage.getItem(BUDGET_STORAGE_KEY);
      if (!raw) return null;
      const num = Number(JSON.parse(raw));
      return Number.isFinite(num) && num > 0 ? num : null;
    } catch {
      return null;
    }
  }

  function saveBudget(amount) {
    try {
      if (typeof amount === 'number' && amount > 0) {
        localStorage.setItem(BUDGET_STORAGE_KEY, JSON.stringify(amount));
      } else {
        localStorage.removeItem(BUDGET_STORAGE_KEY);
      }
    } catch {
      // Ignore storage quota/access errors so the in-memory UI keeps working
    }
  }

  function commitEntries() {
    saveEntries(entries);
    renderApp();
  }

  function computeMetrics(allEntries) {
    let totalReceived = 0;
    let totalSpent = 0;
    const byCategory = new Map();

    allEntries.forEach((entry) => {
      const amt = Number(entry.amount) || 0;
      if (entry.type === 'in') {
        totalReceived += amt;
      } else if (entry.type === 'out') {
        totalSpent += amt;
        byCategory.set(entry.category, (byCategory.get(entry.category) || 0) + amt);
      }
    });

    const currentBalance = totalReceived - totalSpent;
    const categoryBreakdown = Array.from(byCategory.entries())
      .map(([category, amount]) => ({
        category,
        amount,
        pct: totalSpent > 0 ? Math.round((amount / totalSpent) * 100) : 0,
      }))
      .sort((a, b) => b.amount - a.amount);

    return { totalReceived, totalSpent, currentBalance, categoryBreakdown };
  }

  function renderCategoryChart(metrics) {
    categoryDonut.replaceChildren();
    chartLegend.replaceChildren();

    if (metrics.totalSpent <= 0 || metrics.categoryBreakdown.length === 0) {
      chartEmpty.hidden = false;
      chartContent.hidden = true;
      return;
    }

    chartEmpty.hidden = true;
    chartContent.hidden = false;
    donutCenterTotal.textContent = formatRupees(metrics.totalSpent);

    const svgNS = 'http://www.w3.org/2000/svg';
    const radius = 58;
    const circumference = 2 * Math.PI * radius;
    let cumulativeFraction = 0;

    metrics.categoryBreakdown.forEach((item, index) => {
      const color = CHART_COLORS[index % CHART_COLORS.length];
      const fraction = item.amount / metrics.totalSpent;
      const arcLength = fraction * circumference;

      const circle = document.createElementNS(svgNS, 'circle');
      circle.setAttribute('cx', '80');
      circle.setAttribute('cy', '80');
      circle.setAttribute('r', String(radius));
      circle.setAttribute('fill', 'none');
      circle.setAttribute('stroke', color);
      circle.setAttribute('stroke-width', '22');
      circle.setAttribute('stroke-dasharray', `${arcLength} ${circumference}`);
      circle.setAttribute('stroke-dashoffset', String(-cumulativeFraction * circumference));
      categoryDonut.appendChild(circle);

      cumulativeFraction += fraction;

      const li = document.createElement('li');
      li.className = 'legend-item';

      const left = document.createElement('span');
      left.className = 'legend-left';

      const swatch = document.createElement('span');
      swatch.className = 'legend-swatch';
      swatch.style.backgroundColor = color;
      swatch.setAttribute('aria-hidden', 'true');

      const name = document.createElement('span');
      name.className = 'legend-name';
      name.textContent = item.category;

      left.append(swatch, name);

      const right = document.createElement('span');
      right.className = 'legend-right';
      right.textContent = `${formatRupees(item.amount)} (${item.pct}%)`;

      li.append(left, right);
      chartLegend.appendChild(li);
    });
  }

  function renderGoalProgress(metrics) {
    clearGoalBtn.hidden = !goal;

    if (!goal) {
      goalProgressLabel.textContent = 'No goal set yet';
      goalProgressPct.textContent = '0%';
      goalProgressFill.style.width = '0%';
      goalProgressFill.classList.remove('is-complete');
      goalProgressTrack.setAttribute('aria-valuenow', '0');
      goalRemainingText.textContent = 'Enter a target amount and target date above to start tracking.';
      return;
    }

    const effectiveSaved = Math.max(0, metrics.currentBalance);
    const remaining = Math.max(0, goal.amount - metrics.currentBalance);
    const rawPct = (effectiveSaved / goal.amount) * 100;
    const pct = remaining === 0 ? 100 : Math.min(99, Math.floor(rawPct));

    goalProgressLabel.textContent = `${formatRupees(effectiveSaved)} of ${formatRupees(goal.amount)}`;
    goalProgressPct.textContent = `${pct}%`;
    goalProgressFill.style.width = `${pct}%`;
    goalProgressFill.classList.toggle('is-complete', remaining === 0);
    goalProgressTrack.setAttribute('aria-valuenow', String(pct));

    if (remaining === 0) {
      goalRemainingText.textContent = `Goal reached! Target date: ${formatDisplayDate(goal.date)}.`;
    } else {
      goalRemainingText.textContent = `${formatRupees(remaining)} remaining by ${formatDisplayDate(goal.date)}.`;
    }
  }

  function renderMonthlyBudget() {
    clearBudgetBtn.hidden = !monthlyBudget;

    if (!monthlyBudget) {
      budgetProgressLabel.textContent = 'No monthly budget set';
      budgetProgressPct.textContent = '0%';
      budgetProgressFill.style.width = '0%';
      budgetProgressFill.classList.remove('is-over-budget');
      budgetProgressTrack.setAttribute('aria-valuenow', '0');
      budgetStatusText.classList.remove('is-over-budget');
      budgetStatusText.textContent = 'Set a monthly limit to get a gentle heads-up if you overspend.';
      return;
    }

    const currentMonthPrefix = formatLocalYMD(new Date()).slice(0, 7);
    const monthSpent = entries.reduce((sum, entry) => {
      if (entry.type === 'out' && entry.date.startsWith(currentMonthPrefix)) {
        return sum + (Number(entry.amount) || 0);
      }
      return sum;
    }, 0);

    const rawPct = Math.round((monthSpent / monthlyBudget) * 100);
    const barWidth = Math.min(100, rawPct);
    const isOver = monthSpent > monthlyBudget;

    budgetProgressLabel.textContent = `${formatRupees(monthSpent)} spent of ${formatRupees(monthlyBudget)}`;
    budgetProgressPct.textContent = `${rawPct}%`;
    budgetProgressFill.style.width = `${barWidth}%`;
    budgetProgressFill.classList.toggle('is-over-budget', isOver);
    budgetProgressTrack.setAttribute('aria-valuenow', String(barWidth));
    budgetStatusText.classList.toggle('is-over-budget', isOver);

    if (isOver) {
      const overBy = Math.round((monthSpent - monthlyBudget) * 100) / 100;
      budgetStatusText.textContent = `Heads up: You have exceeded this month's budget by ${formatRupees(overBy)}.`;
    } else {
      const left = Math.round((monthlyBudget - monthSpent) * 100) / 100;
      budgetStatusText.textContent = `${formatRupees(left)} remaining in this month's budget.`;
    }
  }

  function renderDashboard(metrics) {
    totalReceivedEl.textContent = formatRupees(metrics.totalReceived);
    totalSpentEl.textContent = formatRupees(metrics.totalSpent);
    currentBalanceEl.textContent = formatRupees(metrics.currentBalance);
    currentBalanceEl.classList.toggle('is-negative', metrics.currentBalance < 0);

    renderGoalProgress(metrics);
    renderCategoryChart(metrics);
    renderMonthlyBudget();
  }

  function setAlertState(cardEl, variant) {
    cardEl.classList.remove('alert-info', 'alert-success', 'alert-warning');
    cardEl.classList.add(`alert-${variant}`);
  }

  function renderAlerts(metrics) {
    // Alert 1: Date-based goal pace alert
    if (!goal) {
      setAlertState(alertGoalCard, 'info');
      alertGoalText.textContent =
        'Set a savings goal and target date to see your daily savings target.';
    } else {
      const remaining = Math.max(0, goal.amount - metrics.currentBalance);
      const daysRemaining = getDaysRemaining(goal.date);

      if (remaining === 0) {
        setAlertState(alertGoalCard, 'success');
        alertGoalText.textContent = `Goal reached! You have saved ${formatRupees(metrics.currentBalance)} against your ${formatRupees(goal.amount)} target.`;
      } else if (daysRemaining < 0) {
        const daysPast = Math.abs(daysRemaining);
        setAlertState(alertGoalCard, 'warning');
        alertGoalText.textContent = `Target date passed ${daysPast} ${daysPast === 1 ? 'day' : 'days'} ago. You still need ${formatRupees(remaining)}—update your target date to keep tracking.`;
      } else if (daysRemaining === 0) {
        setAlertState(alertGoalCard, 'warning');
        alertGoalText.textContent = `Your target date is today! You still need ${formatRupees(remaining)} to reach your ${formatRupees(goal.amount)} goal.`;
      } else {
        const dailyNeeded = Math.ceil(remaining / daysRemaining);
        setAlertState(alertGoalCard, 'info');
        alertGoalText.textContent = `Save ${formatRupees(dailyNeeded)} a day to reach your goal in ${daysRemaining} ${daysRemaining === 1 ? 'day' : 'days'}.`;
      }
    }

    // Alert 2: Category share alert
    if (metrics.totalSpent <= 0 || metrics.categoryBreakdown.length === 0) {
      setAlertState(alertCategoryCard, 'info');
      alertCategoryText.textContent =
        'No expenses recorded yet. Add a Money Out entry to see your top spending category.';
    } else {
      const top = metrics.categoryBreakdown[0];
      setAlertState(alertCategoryCard, top.pct >= 50 ? 'warning' : 'info');
      alertCategoryText.textContent = `${top.category} is ${top.pct}% of your spending (${formatRupees(top.amount)} of ${formatRupees(metrics.totalSpent)}).`;
    }
  }

  function sortNewestFirst(list) {
    return [...list].sort((a, b) => {
      const dateDiff = b.date.localeCompare(a.date);
      if (dateDiff !== 0) return dateDiff;
      return (b.createdAt || 0) - (a.createdAt || 0);
    });
  }

  function getActiveFilters() {
    return {
      keyword: filterKeywordInput.value.trim().toLowerCase(),
      category: filterCategorySelect.value.trim(),
      startDate: filterStartInput.value.trim(),
      endDate: filterEndInput.value.trim(),
    };
  }

  function hasActiveFilters(filters) {
    return Boolean(filters.keyword || filters.category || filters.startDate || filters.endDate);
  }

  function filterEntries(list, filters) {
    return list.filter((entry) => {
      if (filters.category && entry.category !== filters.category) return false;
      if (filters.startDate && entry.date < filters.startDate) return false;
      if (filters.endDate && entry.date > filters.endDate) return false;
      if (filters.keyword) {
        const haystack = `${entry.category} ${entry.note || ''}`.toLowerCase();
        if (!haystack.includes(filters.keyword)) return false;
      }
      return true;
    });
  }

  function formatDisplayDate(dateStr) {
    const [year, month, day] = dateStr.split('-').map(Number);
    return dateFormatter.format(new Date(year, month - 1, day));
  }

  function showStatus(message) {
    statusBanner.textContent = message;
    statusBanner.hidden = false;
    srAnnouncer.textContent = message;
  }

  function resetFormToAddMode() {
    editingId = null;
    form.reset();
    clearAllEntryErrors();
    formCard.classList.remove('is-editing');
    formHeading.textContent = 'Add Entry';
    formSubtitle.textContent = 'Log pocket money received or expenses spent.';
    submitBtn.textContent = 'Save Entry';
    cancelEditBtn.hidden = true;
  }

  function startEdit(id) {
    const target = entries.find((entry) => entry.id === id);
    if (!target) return;

    editingId = target.id;
    clearAllEntryErrors();

    dateInput.value = target.date;
    typeRadios.forEach((radio) => {
      radio.checked = radio.value === target.type;
    });
    categorySelect.value = target.category;
    amountInput.value = String(target.amount);
    noteInput.value = target.note || '';

    formCard.classList.add('is-editing');
    formHeading.textContent = 'Edit Entry';
    formSubtitle.textContent = 'Update the selected transaction and save your changes.';
    submitBtn.textContent = 'Update Entry';
    cancelEditBtn.hidden = false;

    renderApp();
    formCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    dateInput.focus();
  }

  function deleteEntry(id) {
    const target = entries.find((entry) => entry.id === id);
    if (!target) return;

    entries = entries.filter((entry) => entry.id !== id);
    if (editingId === id) {
      resetFormToAddMode();
    }
    commitEntries();
    showStatus(`Deleted ${target.category} entry of ${formatRupees(target.amount)}.`);
  }

  function renderHistory() {
    const filters = getActiveFilters();
    const filtering = hasActiveFilters(filters);
    const sortedAll = sortNewestFirst(entries);
    const visible = filtering ? filterEntries(sortedAll, filters) : sortedAll;

    historyList.replaceChildren();

    const totalCount = sortedAll.length;
    const visibleCount = visible.length;

    if (filtering) {
      entryCountEl.textContent = `Showing ${visibleCount} of ${totalCount} ${totalCount === 1 ? 'entry' : 'entries'}`;
    } else {
      entryCountEl.textContent = `${totalCount} ${totalCount === 1 ? 'entry' : 'entries'} saved in this browser`;
    }

    if (visibleCount === 0) {
      historyEmpty.hidden = false;
      if (totalCount === 0) {
        emptyTitleEl.textContent = 'No entries yet';
        emptyDescEl.textContent =
          'Add your first pocket money or expense entry, or click Load Sample Data to test with fictional records.';
      } else {
        emptyTitleEl.textContent = 'No matching entries';
        emptyDescEl.textContent =
          'Try clearing your search keyword, changing the category, or clicking Reset Filters.';
      }
      return;
    }

    historyEmpty.hidden = true;

    visible.forEach((entry) => {
      const li = document.createElement('li');
      li.className = 'history-item';
      if (entry.id === editingId) {
        li.classList.add('is-editing');
      }

      const topBlock = document.createElement('div');
      topBlock.className = 'history-item-top';

      const main = document.createElement('div');
      main.className = 'history-item-main';

      const topRow = document.createElement('div');
      topRow.className = 'history-top-row';

      const badge = document.createElement('span');
      badge.className = 'category-badge';
      badge.textContent = entry.category;

      const dateEl = document.createElement('span');
      dateEl.className = 'entry-date';
      dateEl.textContent = formatDisplayDate(entry.date);

      topRow.append(badge, dateEl);
      main.append(topRow);

      if (entry.note) {
        const noteEl = document.createElement('p');
        noteEl.className = 'entry-note';
        noteEl.textContent = entry.note;
        main.append(noteEl);
      }

      const amountEl = document.createElement('span');
      const isIn = entry.type === 'in';
      amountEl.className = `entry-amount ${isIn ? 'amount-in' : 'amount-out'}`;
      amountEl.textContent = `${isIn ? '+' : '-'} ${formatRupees(entry.amount)}`;

      topBlock.append(main, amountEl);

      const actions = document.createElement('div');
      actions.className = 'history-item-actions';

      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'btn btn-action';
      editBtn.textContent = entry.id === editingId ? 'Editing...' : 'Edit';
      editBtn.setAttribute('aria-label', `Edit ${entry.category} entry from ${formatDisplayDate(entry.date)}`);
      editBtn.addEventListener('click', () => startEdit(entry.id));

      const deleteBtn = document.createElement('button');
      deleteBtn.type = 'button';
      deleteBtn.className = 'btn btn-action btn-danger';
      deleteBtn.textContent = 'Delete';
      deleteBtn.setAttribute('aria-label', `Delete ${entry.category} entry from ${formatDisplayDate(entry.date)}`);
      deleteBtn.addEventListener('click', () => deleteEntry(entry.id));

      actions.append(editBtn, deleteBtn);
      li.append(topBlock, actions);
      historyList.append(li);
    });
  }

  function renderApp() {
    const metrics = computeMetrics(entries);
    renderDashboard(metrics);
    renderAlerts(metrics);
    renderHistory();
  }

  function getSampleEntries() {
    const now = Date.now();
    const today = new Date();
    const daysAgo = (offset) => {
      const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - offset);
      return formatLocalYMD(d);
    };

    return [
      {
        id: 'sample-1',
        date: daysAgo(12),
        type: 'in',
        category: 'Pocket Money',
        amount: 1500,
        note: 'Monthly allowance from parents (fictional)',
        createdAt: now - 600000,
      },
      {
        id: 'sample-2',
        date: daysAgo(9),
        type: 'out',
        category: 'Books',
        amount: 340,
        note: 'Science workbook & graph pad',
        createdAt: now - 500000,
      },
      {
        id: 'sample-3',
        date: daysAgo(5),
        type: 'out',
        category: 'Travel',
        amount: 120,
        note: 'Weekly bus pass recharge',
        createdAt: now - 400000,
      },
      {
        id: 'sample-4',
        date: daysAgo(3),
        type: 'out',
        category: 'Food & Snacks',
        amount: 85,
        note: 'Canteen samosa and lemon tea',
        createdAt: now - 300000,
      },
      {
        id: 'sample-5',
        date: daysAgo(1),
        type: 'in',
        category: 'Pocket Money',
        amount: 500,
        note: 'Weekend quiz prize money',
        createdAt: now - 200000,
      },
      {
        id: 'sample-6',
        date: daysAgo(0),
        type: 'out',
        category: 'Entertainment',
        amount: 180,
        note: 'Movie ticket with friends',
        createdAt: now - 100000,
      },
    ];
  }

  function syncThisWeekButtonState() {
    const { start, end } = getThisWeekRange();
    const isThisWeek = filterStartInput.value === start && filterEndInput.value === end;
    thisWeekBtn.setAttribute('aria-pressed', isThisWeek ? 'true' : 'false');
  }

  // Entry form validation listeners
  dateInput.addEventListener('input', () => setFieldError(dateInput, 'date-error', ''));
  dateInput.addEventListener('blur', () => {
    if (dateInput.value || dateInput.validity.badInput) {
      setFieldError(dateInput, 'date-error', getDateValidationMessage(dateInput, 'Please choose a date.'));
    }
  });

  typeRadios.forEach((radio) => {
    radio.addEventListener('change', () => setFieldError(typeFieldset, 'type-error', ''));
  });

  categorySelect.addEventListener('change', () => {
    setFieldError(categorySelect, 'category-error', '');
  });

  amountInput.addEventListener('input', () => setFieldError(amountInput, 'amount-error', ''));
  amountInput.addEventListener('blur', () => {
    if (amountInput.value.trim()) {
      setFieldError(amountInput, 'amount-error', getAmountValidationMessage(amountInput, 'Please enter an amount in ₹.'));
    }
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!validateEntryForm()) return;

    const selectedType = typeRadios.find((radio) => radio.checked).value;
    const roundedAmount = Math.round(Number(amountInput.value.trim()) * 100) / 100;
    const entryData = {
      date: dateInput.value.trim(),
      type: selectedType,
      category: categorySelect.value.trim(),
      amount: roundedAmount,
      note: noteInput.value.trim(),
    };

    if (editingId) {
      entries = entries.map((entry) =>
        entry.id === editingId ? { ...entry, ...entryData } : entry
      );
      resetFormToAddMode();
      commitEntries();
      showStatus(`Updated ${entryData.category} entry of ${formatRupees(roundedAmount)}.`);
    } else {
      entries.push({
        id: `entry-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        ...entryData,
        createdAt: Date.now(),
      });
      resetFormToAddMode();
      commitEntries();
      showStatus(
        `Saved ${selectedType === 'in' ? 'Money In' : 'Money Out'} entry of ${formatRupees(roundedAmount)}.`
      );
    }

    dateInput.focus();
  });

  cancelEditBtn.addEventListener('click', () => {
    resetFormToAddMode();
    renderApp();
    showStatus('Edit cancelled.');
  });

  // Goal form validation & persistence (F5)
  goalAmountInput.addEventListener('input', () => setFieldError(goalAmountInput, 'goal-amount-error', ''));
  goalAmountInput.addEventListener('blur', () => {
    if (goalAmountInput.value.trim()) {
      setFieldError(
        goalAmountInput,
        'goal-amount-error',
        getAmountValidationMessage(goalAmountInput, 'Please enter a target amount in ₹.')
      );
    }
  });

  goalDateInput.addEventListener('input', () => setFieldError(goalDateInput, 'goal-date-error', ''));
  goalDateInput.addEventListener('blur', () => {
    if (goalDateInput.value || goalDateInput.validity.badInput) {
      setFieldError(
        goalDateInput,
        'goal-date-error',
        getDateValidationMessage(goalDateInput, 'Please choose a target date.')
      );
    }
  });

  goalForm.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!validateGoalForm()) return;

    goal = {
      amount: Math.round(Number(goalAmountInput.value.trim()) * 100) / 100,
      date: goalDateInput.value.trim(),
    };
    saveGoal(goal);
    renderApp();
    showStatus(`Savings goal saved: ${formatRupees(goal.amount)} by ${formatDisplayDate(goal.date)}.`);
  });

  clearGoalBtn.addEventListener('click', () => {
    goal = null;
    saveGoal(null);
    goalForm.reset();
    setFieldError(goalAmountInput, 'goal-amount-error', '');
    setFieldError(goalDateInput, 'goal-date-error', '');
    renderApp();
    showStatus('Savings goal cleared.');
  });

  // F4 Filter & Search listeners
  filterKeywordInput.addEventListener('input', renderApp);
  filterCategorySelect.addEventListener('change', renderApp);
  filterStartInput.addEventListener('change', () => {
    syncThisWeekButtonState();
    renderApp();
  });
  filterEndInput.addEventListener('change', () => {
    syncThisWeekButtonState();
    renderApp();
  });

  thisWeekBtn.addEventListener('click', () => {
    const isPressed = thisWeekBtn.getAttribute('aria-pressed') === 'true';
    if (isPressed) {
      filterStartInput.value = '';
      filterEndInput.value = '';
      thisWeekBtn.setAttribute('aria-pressed', 'false');
    } else {
      const { start, end } = getThisWeekRange();
      filterStartInput.value = start;
      filterEndInput.value = end;
      thisWeekBtn.setAttribute('aria-pressed', 'true');
    }
    renderApp();
  });

  resetFiltersBtn.addEventListener('click', () => {
    filterKeywordInput.value = '';
    filterCategorySelect.value = '';
    filterStartInput.value = '';
    filterEndInput.value = '';
    thisWeekBtn.setAttribute('aria-pressed', 'false');
    renderApp();
  });

  loadSampleBtn.addEventListener('click', () => {
    const existingIds = new Set(entries.map((entry) => entry.id));
    const missingSamples = getSampleEntries().filter((sample) => !existingIds.has(sample.id));
    let goalLoaded = false;

    if (!goal) {
      const targetDate = new Date();
      targetDate.setDate(targetDate.getDate() + 30);
      goal = {
        amount: 2000,
        date: formatLocalYMD(targetDate),
      };
      saveGoal(goal);
      goalAmountInput.value = String(goal.amount);
      goalDateInput.value = goal.date;
      goalLoaded = true;
    }

    if (missingSamples.length === 0 && !goalLoaded) {
      showStatus('Fictional sample data is already loaded.');
      return;
    }

    entries = [...entries, ...missingSamples];
    commitEntries();
    showStatus(
      `Loaded ${missingSamples.length} fictional sample entries${goalLoaded ? ' and a ₹2,000 sample goal' : ''}.`
    );
  });

  // Optional Bonus: Monthly Spending Budget listeners
  budgetAmountInput.addEventListener('input', () => setFieldError(budgetAmountInput, 'budget-amount-error', ''));
  budgetAmountInput.addEventListener('blur', () => {
    if (budgetAmountInput.value.trim()) {
      setFieldError(
        budgetAmountInput,
        'budget-amount-error',
        getAmountValidationMessage(budgetAmountInput, 'Please enter a monthly budget in ₹.')
      );
    }
  });

  budgetForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const ok = validateChecks([
      {
        el: budgetAmountInput,
        errorId: 'budget-amount-error',
        msg: getAmountValidationMessage(budgetAmountInput, 'Please enter a monthly budget in ₹.'),
        focusEl: budgetAmountInput,
      },
    ]);
    if (!ok) return;

    monthlyBudget = Math.round(Number(budgetAmountInput.value.trim()) * 100) / 100;
    saveBudget(monthlyBudget);
    renderApp();
    showStatus(`Monthly spending budget set to ${formatRupees(monthlyBudget)}.`);
  });

  clearBudgetBtn.addEventListener('click', () => {
    monthlyBudget = null;
    saveBudget(null);
    budgetForm.reset();
    setFieldError(budgetAmountInput, 'budget-amount-error', '');
    renderApp();
    showStatus('Monthly spending budget cleared.');
  });

  // Populate saved goal & budget inputs on initial load
  if (goal) {
    goalAmountInput.value = String(goal.amount);
    goalDateInput.value = goal.date;
  }
  if (monthlyBudget) {
    budgetAmountInput.value = String(monthlyBudget);
  }

  renderApp();
})();
