import axios from "axios";

const API_BASE_URL = "http://localhost:5000/api";

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle token expiration
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (credentials: { email: string; password: string }) =>
    api.post("/auth/login", credentials),

  register: (userData: any) => api.post("/auth/register", userData),

  getProfile: () => api.get("/auth/me"),

  updateProfile: (userData: any) => api.put("/auth/profile", userData),

  changePassword: (passwordData: any) =>
    api.post("/auth/change-password", passwordData),
};

// Expenses API
export const expensesAPI = {
  getAll: (params?: any) => api.get("/expenses", { params }),

  getById: (id: string) => api.get(`/expenses/${id}`),

  create: (expenseData: any) => api.post("/expenses", expenseData),

  update: (id: string, expenseData: any) =>
    api.put(`/expenses/${id}`, expenseData),

  delete: (id: string) => api.delete(`/expenses/${id}`),

  uploadReceipt: (id: string, file: File) => {
    const formData = new FormData();
    formData.append("receipt", file);
    return api.post(`/expenses/${id}/receipt`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },
};

// Categories API
export const categoriesAPI = {
  getAll: () => api.get("/categories"),

  getById: (id: string) => api.get(`/categories/${id}`),

  create: (categoryData: any) => api.post("/categories", categoryData),

  update: (id: string, categoryData: any) =>
    api.put(`/categories/${id}`, categoryData),

  delete: (id: string) => api.delete(`/categories/${id}`),
};

// Budget API
export const budgetAPI = {
  getAll: () => api.get("/budget"),

  getById: (id: string) => api.get(`/budget/${id}`),

  create: (budgetData: any) => api.post("/budget", budgetData),

  update: (id: string, budgetData: any) => api.put(`/budget/${id}`, budgetData),

  delete: (id: string) => api.delete(`/budget/${id}`),
};

// Reports API
export const reportsAPI = {
  getDashboard: (params?: any) => api.get("/reports/dashboard", { params }),

  getSummary: (params?: any) => api.get("/reports/summary", { params }),

  getTrends: (params?: any) => api.get("/reports/trends", { params }),

  getCategories: (params?: any) => api.get("/reports/categories", { params }),

  getMonthly: (params?: any) => api.get("/reports/monthly", { params }),
};

// Users API
export const usersAPI = {
  getProfile: () => api.get("/users/profile"),

  updateProfile: (userData: any) => api.put("/users/profile", userData),

  getStats: () => api.get("/users/stats"),

  getPreferences: () => api.get("/users/preferences"),

  updatePreferences: (preferencesData: any) =>
    api.put("/users/preferences", preferencesData),

  changePassword: (passwordData: any) =>
    api.post("/users/change-password", passwordData),
};

// Spending Alerts API
export const spendingAlertsAPI = {
  getAll: (params?: any) => api.get("/alerts", { params }),

  getById: (id: string) => api.get(`/alerts/${id}`),

  create: (alertData: any) => api.post("/alerts", alertData),

  update: (id: string, alertData: any) => api.put(`/alerts/${id}`, alertData),

  delete: (id: string) => api.delete(`/alerts/${id}`),

  markAsRead: (id: string) => api.patch(`/alerts/${id}/read`),

  dismiss: (id: string) => api.patch(`/alerts/${id}/dismiss`),

  getUnread: () => api.get("/alerts/unread"),
};

// Financial Goals API
export const financialGoalsAPI = {
  getAll: (params?: any) => api.get("/goals", { params }),

  getById: (id: string) => api.get(`/goals/${id}`),

  create: (goalData: any) => api.post("/goals", goalData),

  update: (id: string, goalData: any) => api.put(`/goals/${id}`, goalData),

  delete: (id: string) => api.delete(`/goals/${id}`),

  addProgress: (id: string, progressData: any) =>
    api.post(`/goals/${id}/progress`, progressData),

  getProgress: (id: string) => api.get(`/goals/${id}/progress`),
};

// Debt Tracker API
export const debtTrackerAPI = {
  getAll: (params?: any) => api.get("/debt", { params }),

  getById: (id: string) => api.get(`/debt/${id}`),

  create: (debtData: any) => api.post("/debt", debtData),

  update: (id: string, debtData: any) => api.put(`/debt/${id}`, debtData),

  delete: (id: string) => api.delete(`/debt/${id}`),

  addPayment: (id: string, paymentData: any) =>
    api.post(`/debt/${id}/payments`, paymentData),

  getPayments: (id: string) => api.get(`/debt/${id}/payments`),

  calculatePayoff: (id: string, params?: any) =>
    api.get(`/debt/${id}/payoff-calculation`, { params }),
};

// Savings API
export const savingsAPI = {
  getAll: (params?: any) => api.get("/savings", { params }),

  getById: (id: string) => api.get(`/savings/${id}`),

  create: (savingsData: any) => api.post("/savings", savingsData),

  update: (id: string, savingsData: any) =>
    api.put(`/savings/${id}`, savingsData),

  delete: (id: string) => api.delete(`/savings/${id}`),

  addContribution: (id: string, contributionData: any) =>
    api.post(`/savings/${id}/contributions`, contributionData),

  addWithdrawal: (id: string, withdrawalData: any) =>
    api.post(`/savings/${id}/withdrawals`, withdrawalData),

  getContributions: (id: string) => api.get(`/savings/${id}/contributions`),

  getWithdrawals: (id: string) => api.get(`/savings/${id}/withdrawals`),

  addMilestone: (id: string, milestoneData: any) =>
    api.post(`/savings/${id}/milestones`, milestoneData),

  addNote: (id: string, noteData: any) =>
    api.post(`/savings/${id}/notes`, noteData),
};

// Currency API
export const currencyAPI = {
  convert: (fromCurrency: string, toCurrency: string, amount: number) =>
    api.post("/currency/convert", { fromCurrency, toCurrency, amount }),

  getRates: () => api.get("/currency/rates"),

  getSupportedCurrencies: () => api.get("/currency/supported"),

  updateRates: () => api.post("/currency/update-rates"),
};

export default api;
