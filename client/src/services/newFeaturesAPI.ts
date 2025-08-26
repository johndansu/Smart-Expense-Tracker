import axios from "axios";

const API_BASE_URL = "/api";

// Spending Alerts API
export const spendingAlertsAPI = {
  // Get all alerts
  getAll: async () => {
    const response = await axios.get(`${API_BASE_URL}/alerts`);
    return response.data;
  },

  // Get alerts by filter
  getByFilter: async (filters: {
    severity?: string;
    type?: string;
    isRead?: boolean;
    actionRequired?: boolean;
  }) => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined) {
        params.append(key, value.toString());
      }
    });

    const response = await axios.get(`${API_BASE_URL}/alerts/filter?${params}`);
    return response.data;
  },

  // Get alert statistics
  getStats: async () => {
    const response = await axios.get(`${API_BASE_URL}/alerts/stats`);
    return response.data;
  },

  // Mark alert as read
  markAsRead: async (alertId: string) => {
    const response = await axios.patch(
      `${API_BASE_URL}/alerts/${alertId}/read`
    );
    return response.data;
  },

  // Dismiss alert
  dismiss: async (alertId: string) => {
    const response = await axios.patch(
      `${API_BASE_URL}/alerts/${alertId}/dismiss`
    );
    return response.data;
  },

  // Snooze alert
  snooze: async (alertId: string, hours: number) => {
    const response = await axios.patch(
      `${API_BASE_URL}/alerts/${alertId}/snooze`,
      { hours }
    );
    return response.data;
  },

  // Create custom alert
  create: async (alertData: {
    type: string;
    severity: string;
    title: string;
    message: string;
    categoryId?: string;
    amount: number;
    threshold: number;
    actionRequired?: boolean;
  }) => {
    const response = await axios.post(`${API_BASE_URL}/alerts`, alertData);
    return response.data;
  },

  // Delete alert
  delete: async (alertId: string) => {
    const response = await axios.delete(`${API_BASE_URL}/alerts/${alertId}`);
    return response.data;
  },

  // Bulk mark as read
  bulkMarkAsRead: async (alertIds: string[]) => {
    const response = await axios.patch(`${API_BASE_URL}/alerts/bulk/read`, {
      alertIds,
    });
    return response.data;
  },

  // Bulk dismiss
  bulkDismiss: async (alertIds: string[]) => {
    const response = await axios.patch(`${API_BASE_URL}/alerts/bulk/dismiss`, {
      alertIds,
    });
    return response.data;
  },
};

// Financial Goals API
export const financialGoalsAPI = {
  // Get all goals
  getAll: async () => {
    const response = await axios.get(`${API_BASE_URL}/goals`);
    return response.data;
  },

  // Get goals by status
  getByStatus: async (status: string) => {
    const response = await axios.get(`${API_BASE_URL}/goals/status/${status}`);
    return response.data;
  },

  // Get goals by type
  getByType: async (type: string) => {
    const response = await axios.get(`${API_BASE_URL}/goals/type/${type}`);
    return response.data;
  },

  // Get goal statistics
  getStats: async () => {
    const response = await axios.get(`${API_BASE_URL}/goals/stats`);
    return response.data;
  },

  // Get specific goal
  getById: async (goalId: string) => {
    const response = await axios.get(`${API_BASE_URL}/goals/${goalId}`);
    return response.data;
  },

  // Create goal
  create: async (goalData: {
    title: string;
    description?: string;
    type: string;
    targetAmount: number;
    currentAmount?: number;
    monthlyContribution?: number;
    deadline: string;
    priority?: string;
    category?: string;
  }) => {
    const response = await axios.post(`${API_BASE_URL}/goals`, goalData);
    return response.data;
  },

  // Update goal
  update: async (goalId: string, goalData: any) => {
    const response = await axios.put(
      `${API_BASE_URL}/goals/${goalId}`,
      goalData
    );
    return response.data;
  },

  // Add contribution
  addContribution: async (goalId: string, amount: number, note?: string) => {
    const response = await axios.post(
      `${API_BASE_URL}/goals/${goalId}/contribution`,
      { amount, note }
    );
    return response.data;
  },

  // Update monthly contribution
  updateMonthlyContribution: async (goalId: string, amount: number) => {
    const response = await axios.patch(
      `${API_BASE_URL}/goals/${goalId}/monthly-contribution`,
      { amount }
    );
    return response.data;
  },

  // Pause goal
  pause: async (goalId: string) => {
    const response = await axios.patch(`${API_BASE_URL}/goals/${goalId}/pause`);
    return response.data;
  },

  // Resume goal
  resume: async (goalId: string) => {
    const response = await axios.patch(
      `${API_BASE_URL}/goals/${goalId}/resume`
    );
    return response.data;
  },

  // Cancel goal
  cancel: async (goalId: string) => {
    const response = await axios.patch(
      `${API_BASE_URL}/goals/${goalId}/cancel`
    );
    return response.data;
  },

  // Add milestone
  addMilestone: async (goalId: string, amount: number, description: string) => {
    const response = await axios.post(
      `${API_BASE_URL}/goals/${goalId}/milestones`,
      { amount, description }
    );
    return response.data;
  },

  // Add note
  addNote: async (goalId: string, content: string) => {
    const response = await axios.post(`${API_BASE_URL}/goals/${goalId}/notes`, {
      content,
    });
    return response.data;
  },

  // Delete goal
  delete: async (goalId: string) => {
    const response = await axios.delete(`${API_BASE_URL}/goals/${goalId}`);
    return response.data;
  },
};

// Debt Tracker API
export const debtTrackerAPI = {
  // Get all debts
  getAll: async () => {
    const response = await axios.get(`${API_BASE_URL}/debt`);
    return response.data;
  },

  // Get debts by status
  getByStatus: async (status: string) => {
    const response = await axios.get(`${API_BASE_URL}/debt/status/${status}`);
    return response.data;
  },

  // Get debts by type
  getByType: async (type: string) => {
    const response = await axios.get(`${API_BASE_URL}/debt/type/${type}`);
    return response.data;
  },

  // Get debt statistics
  getStats: async () => {
    const response = await axios.get(`${API_BASE_URL}/debt/stats`);
    return response.data;
  },

  // Get specific debt
  getById: async (debtId: string) => {
    const response = await axios.get(`${API_BASE_URL}/debt/${debtId}`);
    return response.data;
  },

  // Create debt
  create: async (debtData: {
    name: string;
    type: string;
    creditor: string;
    accountNumber?: string;
    originalBalance: number;
    currentBalance: number;
    creditLimit?: number;
    interestRate: number;
    minimumPayment: number;
    dueDate: number;
    priority?: string;
    notes?: string;
  }) => {
    const response = await axios.post(`${API_BASE_URL}/debt`, debtData);
    return response.data;
  },

  // Update debt
  update: async (debtId: string, debtData: any) => {
    const response = await axios.put(
      `${API_BASE_URL}/debt/${debtId}`,
      debtData
    );
    return response.data;
  },

  // Add payment
  addPayment: async (debtId: string, amount: number, note?: string) => {
    const response = await axios.post(
      `${API_BASE_URL}/debt/${debtId}/payment`,
      { amount, note }
    );
    return response.data;
  },

  // Update balance
  updateBalance: async (debtId: string, newBalance: number, note?: string) => {
    const response = await axios.patch(
      `${API_BASE_URL}/debt/${debtId}/balance`,
      { newBalance, note }
    );
    return response.data;
  },

  // Add alert
  addAlert: async (debtId: string, type: string, message: string) => {
    const response = await axios.post(`${API_BASE_URL}/debt/${debtId}/alerts`, {
      type,
      message,
    });
    return response.data;
  },

  // Mark alert as read
  markAlertAsRead: async (debtId: string, alertId: string) => {
    const response = await axios.patch(
      `${API_BASE_URL}/debt/${debtId}/alerts/${alertId}/read`
    );
    return response.data;
  },

  // Calculate DTI
  calculateDTI: async (debtId: string, monthlyIncome: number) => {
    const response = await axios.post(`${API_BASE_URL}/debt/${debtId}/dti`, {
      monthlyIncome,
    });
    return response.data;
  },

  // Delete debt
  delete: async (debtId: string) => {
    const response = await axios.delete(`${API_BASE_URL}/debt/${debtId}`);
    return response.data;
  },
};

// Savings API
export const savingsAPI = {
  // Get all savings
  getAll: async () => {
    const response = await axios.get(`${API_BASE_URL}/savings`);
    return response.data;
  },

  // Get savings by status
  getByStatus: async (status: string) => {
    const response = await axios.get(
      `${API_BASE_URL}/savings/status/${status}`
    );
    return response.data;
  },

  // Get savings by type
  getByType: async (type: string) => {
    const response = await axios.get(`${API_BASE_URL}/savings/type/${type}`);
    return response.data;
  },

  // Get savings statistics
  getStats: async () => {
    const response = await axios.get(`${API_BASE_URL}/savings/stats`);
    return response.data;
  },

  // Get specific savings
  getById: async (savingsId: string) => {
    const response = await axios.get(`${API_BASE_URL}/savings/${savingsId}`);
    return response.data;
  },

  // Create savings
  create: async (savingsData: {
    name: string;
    description?: string;
    type: string;
    targetAmount: number;
    currentAmount?: number;
    monthlyGoal?: number;
    interestRate?: number;
    targetDate?: string;
    priority?: string;
    category?: string;
  }) => {
    const response = await axios.post(`${API_BASE_URL}/savings`, savingsData);
    return response.data;
  },

  // Update savings
  update: async (savingsId: string, savingsData: any) => {
    const response = await axios.put(
      `${API_BASE_URL}/savings/${savingsId}`,
      savingsData
    );
    return response.data;
  },

  // Add contribution
  addContribution: async (
    savingsId: string,
    amount: number,
    source?: string,
    note?: string
  ) => {
    const response = await axios.post(
      `${API_BASE_URL}/savings/${savingsId}/contribution`,
      { amount, source, note }
    );
    return response.data;
  },

  // Add withdrawal
  addWithdrawal: async (
    savingsId: string,
    amount: number,
    reason?: string,
    note?: string
  ) => {
    const response = await axios.post(
      `${API_BASE_URL}/savings/${savingsId}/withdrawal`,
      { amount, reason, note }
    );
    return response.data;
  },

  // Update monthly goal
  updateMonthlyGoal: async (savingsId: string, amount: number) => {
    const response = await axios.patch(
      `${API_BASE_URL}/savings/${savingsId}/monthly-goal`,
      { amount }
    );
    return response.data;
  },

  // Pause savings
  pause: async (savingsId: string) => {
    const response = await axios.patch(
      `${API_BASE_URL}/savings/${savingsId}/pause`
    );
    return response.data;
  },

  // Resume savings
  resume: async (savingsId: string) => {
    const response = await axios.patch(
      `${API_BASE_URL}/savings/${savingsId}/resume`
    );
    return response.data;
  },

  // Cancel savings
  cancel: async (savingsId: string) => {
    const response = await axios.patch(
      `${API_BASE_URL}/savings/${savingsId}/cancel`
    );
    return response.data;
  },

  // Enable auto-transfer
  enableAutoTransfer: async (
    savingsId: string,
    amount: number,
    frequency: string
  ) => {
    const response = await axios.post(
      `${API_BASE_URL}/savings/${savingsId}/auto-transfer`,
      { amount, frequency }
    );
    return response.data;
  },

  // Disable auto-transfer
  disableAutoTransfer: async (savingsId: string) => {
    const response = await axios.delete(
      `${API_BASE_URL}/savings/${savingsId}/auto-transfer`
    );
    return response.data;
  },

  // Add milestone
  addMilestone: async (
    savingsId: string,
    amount: number,
    description: string
  ) => {
    const response = await axios.post(
      `${API_BASE_URL}/savings/${savingsId}/milestones`,
      { amount, description }
    );
    return response.data;
  },

  // Add note
  addNote: async (savingsId: string, content: string) => {
    const response = await axios.post(
      `${API_BASE_URL}/savings/${savingsId}/notes`,
      { content }
    );
    return response.data;
  },

  // Delete savings
  delete: async (savingsId: string) => {
    const response = await axios.delete(`${API_BASE_URL}/savings/${savingsId}`);
    return response.data;
  },
};

// Currency API
export const currencyAPI = {
  // Get exchange rates
  getRates: async (base: string = "USD") => {
    const response = await axios.get(
      `${API_BASE_URL}/currency/rates?base=${base}`
    );
    return response.data;
  },

  // Convert currency
  convert: async (amount: number, fromCurrency: string, toCurrency: string) => {
    const response = await axios.post(`${API_BASE_URL}/currency/convert`, {
      amount,
      fromCurrency,
      toCurrency,
    });
    return response.data;
  },

  // Get supported currencies
  getSupported: async () => {
    const response = await axios.get(`${API_BASE_URL}/currency/supported`);
    return response.data;
  },

  // Get currency info
  getInfo: async (currency: string) => {
    const response = await axios.get(
      `${API_BASE_URL}/currency/info/${currency}`
    );
    return response.data;
  },
};
