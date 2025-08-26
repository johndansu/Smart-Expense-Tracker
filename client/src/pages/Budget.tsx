import { useState, useEffect } from "react";
import {
  PieChart,
  TrendingUp,
  AlertTriangle,
  Plus,
  Loader,
  Edit,
  Trash2,
} from "lucide-react";
import { budgetAPI, categoriesAPI } from "../services/api";
import toast from "react-hot-toast";
import { useCurrency } from "../hooks/useCurrency";
import { formatCurrency, formatCurrencyConvertedSync } from "../utils/currency";

const Budget = () => {
  const [budgets, setBudgets] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState<any>(null);
  const [formData, setFormData] = useState({
    categoryId: "",
    amount: "",
    period: "monthly",
    rollover: false,
  });
  const { currency } = useCurrency();

  useEffect(() => {
    fetchBudgets();
    fetchCategories();
  }, []);

  const fetchBudgets = async () => {
    try {
      setLoading(true);
      const response = await budgetAPI.getAll();
      setBudgets(response.data.budgets || []);
    } catch (error: any) {
      toast.error("Failed to fetch budgets");
      console.error("Error fetching budgets:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await categoriesAPI.getAll();
      setCategories(response.data.categories || []);
    } catch (error: any) {
      console.error("Error fetching categories:", error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingBudget) {
        await budgetAPI.update(editingBudget.id, {
          amount: parseFloat(formData.amount),
          period: formData.period,
          rollover: formData.rollover,
        });
        toast.success("Budget updated successfully");
      } else {
        await budgetAPI.create({
          categoryId: formData.categoryId,
          amount: parseFloat(formData.amount),
          period: formData.period,
          rollover: formData.rollover,
        });
        toast.success("Budget created successfully");
      }

      setIsModalOpen(false);
      setEditingBudget(null);
      resetForm();
      fetchBudgets();
    } catch (error: any) {
      toast.error(error.response?.data?.error || "Failed to save budget");
    }
  };

  const handleEdit = (budget: any) => {
    setEditingBudget(budget);
    setFormData({
      categoryId: budget.id,
      amount: budget.budget.amount.toString(),
      period: budget.budget.period,
      rollover: budget.budget.rollover,
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (budgetId: string) => {
    if (window.confirm("Are you sure you want to delete this budget?")) {
      try {
        await budgetAPI.delete(budgetId);
        toast.success("Budget deleted successfully");
        fetchBudgets();
      } catch (error: any) {
        toast.error("Failed to delete budget");
      }
    }
  };

  const resetForm = () => {
    setFormData({
      categoryId: "",
      amount: "",
      period: "monthly",
      rollover: false,
    });
  };

  const openModal = () => {
    setEditingBudget(null);
    resetForm();
    setIsModalOpen(true);
  };

  // Calculate totals
  const totalBudget = budgets.reduce(
    (sum, budget) => sum + (budget.budget?.amount || 0),
    0
  );
  const totalSpent = budgets.reduce(
    (sum, budget) => sum + (budget.spent || 0),
    0
  );
  const totalRemaining = totalBudget - totalSpent;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <Loader className="animate-spin h-12 w-12 text-primary-600 mx-auto" />
          <p className="mt-4 text-gray-600">Loading budgets...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Budget</h1>
          <p className="text-gray-600">Track your spending against budgets</p>
        </div>
        <button
          onClick={openModal}
          className="btn-primary flex items-center gap-2 mt-4 sm:mt-0"
        >
          <Plus className="h-4 w-4" />
          Add Budget
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Budget Overview
          </h3>
          <div className="space-y-4">
            {budgets.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-500 mb-4">No budgets set yet</p>
                <button onClick={openModal} className="btn-secondary">
                  Set Your First Budget
                </button>
              </div>
            ) : (
              budgets.map((budget) => {
                const percentage =
                  budget.budget?.amount > 0
                    ? (budget.spent / budget.budget.amount) * 100
                    : 0;
                const isOverBudget =
                  budget.spent > (budget.budget?.amount || 0);
                const isWarning = percentage > 80 && !isOverBudget;

                return (
                  <div key={budget.id} className="space-y-2">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-3">
                        <span className="font-medium text-gray-700">
                          {budget.name}
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleEdit(budget)}
                            className="p-1 hover:bg-gray-100 rounded"
                          >
                            <Edit className="h-3 w-3 text-gray-500" />
                          </button>
                          <button
                            onClick={() => handleDelete(budget.id)}
                            className="p-1 hover:bg-gray-100 rounded"
                          >
                            <Trash2 className="h-3 w-3 text-red-500" />
                          </button>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        {isOverBudget && (
                          <AlertTriangle className="h-4 w-4 text-danger-500" />
                        )}
                        {isWarning && (
                          <AlertTriangle className="h-4 w-4 text-warning-500" />
                        )}
                        <span
                          className={`text-sm font-medium ${
                            isOverBudget
                              ? "text-danger-600"
                              : isWarning
                              ? "text-warning-600"
                              : "text-gray-600"
                          }`}
                        >
                          {formatCurrencyConvertedSync(
                            budget.spent || 0,
                            currency,
                            "USD"
                          )}{" "}
                          /{" "}
                          {formatCurrencyConvertedSync(
                            budget.budget?.amount || 0,
                            currency,
                            "USD"
                          )}
                        </span>
                      </div>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full transition-all duration-300 ${
                          isOverBudget
                            ? "bg-danger-500"
                            : isWarning
                            ? "bg-warning-500"
                            : "bg-primary-500"
                        }`}
                        style={{ width: `${Math.min(percentage, 100)}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-xs text-gray-500">
                      <span>{budget.budget?.period || "monthly"} budget</span>
                      <span
                        className={
                          isOverBudget ? "text-danger-600" : "text-gray-600"
                        }
                      >
                        {isOverBudget
                          ? `Over by ${formatCurrencyConvertedSync(
                              Math.abs(budget.remaining || 0),
                              currency,
                              "USD"
                            )}`
                          : `Remaining: ${formatCurrencyConvertedSync(
                              budget.remaining || 0,
                              currency,
                              "USD"
                            )}`}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Quick Stats
          </h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-success-50 rounded-lg">
              <div className="flex items-center space-x-3">
                <TrendingUp className="h-6 w-6 text-success-600" />
                <div>
                  <p className="text-sm font-medium text-success-600">
                    Total Budget
                  </p>
                  <p className="text-lg font-bold text-success-700">
                    {formatCurrencyConvertedSync(totalBudget, currency, "USD")}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between p-4 bg-primary-50 rounded-lg">
              <div className="flex items-center space-x-3">
                <PieChart className="h-6 w-6 text-primary-600" />
                <div>
                  <p className="text-sm font-medium text-primary-600">
                    Total Spent
                  </p>
                  <p className="text-lg font-bold text-primary-700">
                    {formatCurrencyConvertedSync(totalSpent, currency, "USD")}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="w-6 h-6 rounded-full bg-gray-600 flex items-center justify-center">
                  <span className="text-white text-xs font-bold">$</span>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Remaining</p>
                  <p className="text-lg font-bold text-gray-700">
                    {formatCurrencyConvertedSync(totalRemaining, currency, "USD")}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Budget Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              {editingBudget ? "Edit Budget" : "Set Budget"}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4">
              {!editingBudget && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Category
                  </label>
                  <select
                    value={formData.categoryId}
                    onChange={(e) =>
                      setFormData({ ...formData, categoryId: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    required
                  >
                    <option value="">Select a category</option>
                    {categories.map((category) => (
                      <option key={category._id} value={category._id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Budget Amount
                </label>
                <input
                  type="number"
                  value={formData.amount}
                  onChange={(e) =>
                    setFormData({ ...formData, amount: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  placeholder="0.00"
                  step="0.01"
                  min="0.01"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Period
                </label>
                <select
                  value={formData.period}
                  onChange={(e) =>
                    setFormData({ ...formData, period: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                >
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                  <option value="quarterly">Quarterly</option>
                  <option value="yearly">Yearly</option>
                </select>
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="rollover"
                  checked={formData.rollover}
                  onChange={(e) =>
                    setFormData({ ...formData, rollover: e.target.checked })
                  }
                  className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                />
                <label
                  htmlFor="rollover"
                  className="ml-2 block text-sm text-gray-900"
                >
                  Allow rollover to next period
                </label>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="btn-secondary flex-1"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary flex-1">
                  {editingBudget ? "Update" : "Create"} Budget
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Budget;
