const API = {
  async request(url, options = {}) {
    const response = await fetch(url, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || 'Request failed');
    }
    return data;
  },

  getCategories() {
    return this.request('/api/categories');
  },

  getAnalytics() {
    return this.request('/api/transactions/analytics');
  },

  getTransactions(filters = {}) {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value);
      }
    });
    const query = params.toString();
    return this.request(`/api/transactions${query ? `?${query}` : ''}`);
  },

  createTransaction(payload) {
    return this.request('/api/transactions', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  updateTransaction(id, payload) {
    return this.request(`/api/transactions/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  deleteTransaction(id) {
    return this.request(`/api/transactions/${id}`, {
      method: 'DELETE',
    });
  },

  getGoals() {
    return this.request('/api/goals');
  },

  createGoal(payload) {
    return this.request('/api/goals', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  updateGoal(id, payload) {
    return this.request(`/api/goals/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  deleteGoal(id) {
    return this.request(`/api/goals/${id}`, {
      method: 'DELETE',
    });
  },
};
