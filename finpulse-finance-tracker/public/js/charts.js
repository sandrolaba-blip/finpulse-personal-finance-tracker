const ChartsManager = {
  instances: {},

  destroyIfExists(id) {
    if (this.instances[id]) {
      this.instances[id].destroy();
      delete this.instances[id];
    }
  },

  formatCurrency(val) {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(val);
  },

  renderAll(analytics) {
    const { monthly, byCategory, balanceTimeline } = analytics;

    this.renderIncomeVsExpenses('dashIncomeExpenseChart', monthly);
    this.renderCategoryDoughnut('dashCategoryChart', byCategory);

    this.renderIncomeVsExpenses('analyticsIncomeExpenseChart', monthly);
    this.renderCategoryDoughnut('analyticsCategoryChart', byCategory);
    this.renderBalanceOverTime('analyticsBalanceChart', balanceTimeline);
    this.renderSpendingTrend('analyticsSpendingTrendChart', monthly);
  },

  renderIncomeVsExpenses(canvasId, monthly) {
    const ctx = document.getElementById(canvasId);
    if (!ctx) return;
    this.destroyIfExists(canvasId);

    this.instances[canvasId] = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: monthly.map((m) => m.month_label),
        datasets: [
          {
            label: 'Income',
            data: monthly.map((m) => m.income),
            backgroundColor: '#10b981',
            borderRadius: 6,
          },
          {
            label: 'Expenses',
            data: monthly.map((m) => m.expenses),
            backgroundColor: '#ef4444',
            borderRadius: 6,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'top' },
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              callback: (v) => this.formatCurrency(v),
            },
          },
        },
      },
    });
  },

  renderCategoryDoughnut(canvasId, byCategory) {
    const ctx = document.getElementById(canvasId);
    if (!ctx) return;
    this.destroyIfExists(canvasId);

    const hasData = byCategory && byCategory.length > 0;

    this.instances[canvasId] = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: hasData ? byCategory.map((c) => c.category) : ['No Expenses Yet'],
        datasets: [
          {
            data: hasData ? byCategory.map((c) => c.total) : [1],
            backgroundColor: hasData ? byCategory.map((c) => c.color) : ['#e2e8f0'],
            borderWidth: 2,
            borderColor: '#ffffff',
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '65%',
        plugins: {
          legend: { position: 'right' },
        },
      },
    });
  },

  renderBalanceOverTime(canvasId, timeline) {
    const ctx = document.getElementById(canvasId);
    if (!ctx) return;
    this.destroyIfExists(canvasId);

    this.instances[canvasId] = new Chart(ctx, {
      type: 'line',
      data: {
        labels: timeline.map((t) => t.date_label),
        datasets: [
          {
            label: 'Cumulative Net Balance',
            data: timeline.map((t) => t.cumulative_balance),
            borderColor: '#4f46e5',
            backgroundColor: 'rgba(79, 70, 229, 0.12)',
            fill: true,
            tension: 0.35,
            pointRadius: 3,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          y: {
            ticks: {
              callback: (v) => this.formatCurrency(v),
            },
          },
        },
      },
    });
  },

  renderSpendingTrend(canvasId, monthly) {
    const ctx = document.getElementById(canvasId);
    if (!ctx) return;
    this.destroyIfExists(canvasId);

    this.instances[canvasId] = new Chart(ctx, {
      type: 'line',
      data: {
        labels: monthly.map((m) => m.month_label),
        datasets: [
          {
            label: 'Monthly Spending',
            data: monthly.map((m) => m.expenses),
            borderColor: '#f59e0b',
            backgroundColor: 'rgba(245, 158, 11, 0.15)',
            fill: true,
            tension: 0.35,
            pointRadius: 4,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              callback: (v) => this.formatCurrency(v),
            },
          },
        },
      },
    });
  },
};
