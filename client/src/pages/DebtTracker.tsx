import { useState, useEffect } from "react";
import {
  CreditCard,
  Plus,
  TrendingDown,
  AlertTriangle,
  Loader,
  DollarSign,
  Calendar,
  Percent,
  X,
} from "lucide-react";
import { debtTrackerAPI } from "../services/api";
import { useCurrency } from "../hooks/useCurrency";
import { formatCurrencyConvertedSync } from "../utils/currency";
import toast from "react-hot-toast";

interface Debt {
  _id: string;
  name: string;
  type: string;
  balance: number;
  limit: number;
  apr: number;
  minimumPayment: number;
  dueDate?: string;
  status: "active" | "paid_off" | "defaulted";
  priority: "low" | "medium" | "high" | "urgent";
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

interface CreateDebtForm {
  name: string;
  type: string;
  balance: number;
  limit: number;
  apr: number;
  minimumPayment: number;
  dueDate: string;
  priority: "low" | "medium" | "high" | "urgent";
  notes: string;
}

const DebtTracker = () => {
  const { currency } = useCurrency();
  const [debts, setDebts] = useState<Debt[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [creating, setCreating] = useState(false);
  const [formData, setFormData] = useState<CreateDebtForm>({
    name: "",
    type: "credit_card",
    balance: 0,
    limit: 0,
    apr: 0,
    minimumPayment: 0,
    dueDate: "",
    priority: "medium",
    notes: "",
  });

  useEffect(() => {
    fetchDebts();
  }, []);

  const fetchDebts = async () => {
    try {
      setLoading(true);
      const response = await debtTrackerAPI.getAll();
      setDebts(response.data);
    } catch (error: any) {
      console.error("Error fetching debts:", error);
      toast.error("Failed to fetch debt information");
      setDebts([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateDebt = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setCreating(true);
      const response = await debtTrackerAPI.create(formData);
      setDebts((prev) => [response.data, ...prev]);
      setShowCreateModal(false);
      setFormData({
        name: "",
        type: "credit_card",
        balance: 0,
        limit: 0,
        apr: 0,
        minimumPayment: 0,
        dueDate: "",
        priority: "medium",
        notes: "",
      });
      toast.success("Debt record created successfully");
    } catch (error: any) {
      console.error("Error creating debt:", error);
      toast.error("Failed to create debt record");
    } finally {
      setCreating(false);
    }
  };

  const handleInputChange = (field: keyof CreateDebtForm, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleDeleteDebt = async (debtId: string) => {
    if (window.confirm("Are you sure you want to delete this debt record?")) {
      try {
        await debtTrackerAPI.delete(debtId);
        setDebts((prev) => prev.filter((debt) => debt._id !== debtId));
        toast.success("Debt record deleted successfully");
      } catch (error: any) {
        console.error("Error deleting debt:", error);
        toast.error("Failed to delete debt record");
      }
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "urgent":
        return "text-red-600 bg-red-100 border-red-200";
      case "high":
        return "text-orange-600 bg-orange-100 border-orange-200";
      case "medium":
        return "text-yellow-600 bg-yellow-100 border-yellow-200";
      case "low":
        return "text-green-600 bg-green-100 border-green-200";
      default:
        return "text-gray-600 bg-gray-100 border-gray-200";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "paid_off":
        return "text-green-600 bg-green-100 border-green-200";
      case "active":
        return "text-blue-600 bg-blue-100 border-blue-200";
      case "defaulted":
        return "text-red-600 bg-red-100 border-red-200";
      default:
        return "text-gray-600 bg-gray-100 border-gray-200";
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <Loader className="animate-spin h-12 w-12 text-primary-600 mx-auto" />
          <p className="mt-4 text-gray-600">Loading debt information...</p>
        </div>
      </div>
    );
  }

  const totalDebt = debts.reduce((sum, debt) => sum + debt.balance, 0);
  const totalLimit = debts.reduce((sum, debt) => sum + debt.limit, 0);
  const totalMinimumPayment = debts.reduce(
    (sum, debt) => sum + debt.minimumPayment,
    0
  );
  const utilizationRate = totalLimit > 0 ? (totalDebt / totalLimit) * 100 : 0;

  const getRiskLevel = (utilization: number) => {
    if (utilization > 80)
      return { level: "HIGH", color: "text-red-600 bg-red-100 border-red-200" };
    if (utilization > 60)
      return {
        level: "MEDIUM",
        color: "text-orange-600 bg-orange-100 border-orange-200",
      };
    return {
      level: "LOW",
      color: "text-green-600 bg-green-100 border-green-200",
    };
  };

  const riskLevel = getRiskLevel(utilizationRate);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Debt Tracker</h1>
          <p className="text-gray-600">
            Monitor and manage your debt obligations
          </p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="btn-primary flex items-center gap-2"
        >
          <Plus className="h-4 w-4" />
          Add Debt
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-red-50 p-4 rounded-lg border border-red-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-red-600">Total Debt</p>
              <p className="text-2xl font-bold text-red-700">
                {formatCurrencyConvertedSync(totalDebt, currency, "USD")}
              </p>
            </div>
            <CreditCard className="h-8 w-8 text-red-500" />
          </div>
        </div>

        <div className="bg-orange-50 p-4 rounded-lg border border-orange-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-orange-600">Utilization</p>
              <p className="text-2xl font-bold text-orange-700">
                {utilizationRate.toFixed(1)}%
              </p>
            </div>
            <TrendingDown className="h-8 w-8 text-orange-500" />
          </div>
        </div>

        <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-yellow-600">Risk Level</p>
              <p className="text-2xl font-bold text-yellow-700">
                {riskLevel.level}
              </p>
            </div>
            <AlertTriangle className="h-8 w-8 text-yellow-500" />
          </div>
        </div>

        <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-blue-600">Min. Payment</p>
              <p className="text-2xl font-bold text-blue-700">
                {formatCurrencyConvertedSync(
                  totalMinimumPayment,
                  currency,
                  "USD"
                )}
              </p>
            </div>
            <DollarSign className="h-8 w-8 text-blue-500" />
          </div>
        </div>
      </div>

      {/* Debt List */}
      <div className="bg-white rounded-lg shadow-sm border">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Your Debts</h2>
        </div>

        {debts.length === 0 ? (
          <div className="text-center py-12">
            <CreditCard className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No debt records
            </h3>
            <p className="text-gray-500 mb-4">
              Great job! You don't have any active debt to track
            </p>
            <button
              onClick={() => setShowCreateModal(true)}
              className="btn-primary"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Debt Record
            </button>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {debts.map((debt) => (
              <div key={debt._id} className="px-6 py-4">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h3 className="font-medium text-gray-900">{debt.name}</h3>
                      <span
                        className={`px-2 py-1 text-xs font-medium rounded-full ${getPriorityColor(
                          debt.priority
                        )}`}
                      >
                        {debt.priority.toUpperCase()}
                      </span>
                      <span
                        className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(
                          debt.status
                        )}`}
                      >
                        {debt.status.toUpperCase()}
                      </span>
                    </div>
                    <p className="text-sm text-gray-500 mb-2">{debt.type}</p>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <span className="text-gray-600">Balance</span>
                        <p className="font-medium text-gray-900">
                          {formatCurrencyConvertedSync(
                            debt.balance,
                            currency,
                            "USD"
                          )}
                        </p>
                      </div>
                      <div>
                        <span className="text-gray-600">Limit</span>
                        <p className="font-medium text-gray-900">
                          {formatCurrencyConvertedSync(
                            debt.limit,
                            currency,
                            "USD"
                          )}
                        </p>
                      </div>
                      <div>
                        <span className="text-gray-600">APR</span>
                        <p className="font-medium text-gray-900 flex items-center">
                          <Percent className="h-3 w-3 mr-1" />
                          {debt.apr}%
                        </p>
                      </div>
                      <div>
                        <span className="text-gray-600">Min. Payment</span>
                        <p className="font-medium text-gray-900">
                          {formatCurrencyConvertedSync(
                            debt.minimumPayment,
                            currency,
                            "USD"
                          )}
                        </p>
                      </div>
                    </div>

                    {debt.dueDate && (
                      <div className="flex items-center space-x-2 text-sm text-gray-500 mt-2">
                        <Calendar className="h-4 w-4" />
                        <span>
                          Due: {new Date(debt.dueDate).toLocaleDateString()}
                        </span>
                      </div>
                    )}

                    {debt.notes && (
                      <p className="text-sm text-gray-600 mt-2">{debt.notes}</p>
                    )}
                  </div>

                  <div className="flex items-center space-x-2 ml-4">
                    <button
                      onClick={() => {}} // TODO: Implement edit
                      className="p-2 text-gray-400 hover:text-blue-600 transition-colors"
                      title="Edit debt"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteDebt(debt._id)}
                      className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                      title="Delete debt"
                    >
                      <TrendingDown className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Debt Payoff Tips */}
      <div className="bg-gradient-to-r from-purple-50 to-pink-50 border border-purple-200 rounded-xl p-6">
        <div className="flex items-center space-x-3 mb-4">
          <div className="p-3 bg-purple-100 rounded-full">
            <TrendingDown className="h-6 w-6 text-purple-600" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-purple-800">
              Debt Payoff Strategies
            </h2>
            <p className="text-purple-700">
              Effective methods to eliminate your debt faster
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white p-4 rounded-lg border border-purple-200">
            <h3 className="font-semibold text-purple-800 mb-2">
              🎯 Debt Snowball Method
            </h3>
            <p className="text-purple-700 text-sm">
              Pay off smallest debts first to build momentum and motivation
            </p>
          </div>
          <div className="bg-white p-4 rounded-lg border border-purple-200">
            <h3 className="font-semibold text-purple-800 mb-2">
              🔥 Debt Avalanche Method
            </h3>
            <p className="text-purple-700 text-sm">
              Focus on highest interest rate debts to minimize total interest
              paid
            </p>
          </div>
          <div className="bg-white p-4 rounded-lg border border-purple-200">
            <h3 className="font-semibold text-purple-800 mb-2">
              💰 Increase Payments
            </h3>
            <p className="text-purple-700 text-sm">
              Pay more than minimum to accelerate payoff and reduce interest
            </p>
          </div>
          <div className="bg-white p-4 rounded-lg border border-purple-200">
            <h3 className="font-semibold text-purple-800 mb-2">
              📱 Use Windfalls
            </h3>
            <p className="text-purple-700 text-sm">
              Apply bonuses, tax refunds, or extra income directly to debt
            </p>
          </div>
        </div>
      </div>

      {/* Create Debt Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-gray-900">
                Add Debt Record
              </h2>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateDebt} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Debt Name
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => handleInputChange("name", e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  placeholder="e.g., Credit Card 1"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Debt Type
                </label>
                <select
                  value={formData.type}
                  onChange={(e) => handleInputChange("type", e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  required
                >
                  <option value="credit_card">Credit Card</option>
                  <option value="personal_loan">Personal Loan</option>
                  <option value="student_loan">Student Loan</option>
                  <option value="mortgage">Mortgage</option>
                  <option value="car_loan">Car Loan</option>
                  <option value="medical_debt">Medical Debt</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Current Balance
                  </label>
                  <input
                    type="number"
                    value={formData.balance}
                    onChange={(e) =>
                      handleInputChange(
                        "balance",
                        parseFloat(e.target.value) || 0
                      )
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                    placeholder="0.00"
                    step="0.01"
                    min="0"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Credit Limit
                  </label>
                  <input
                    type="number"
                    value={formData.limit}
                    onChange={(e) =>
                      handleInputChange(
                        "limit",
                        parseFloat(e.target.value) || 0
                      )
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                    placeholder="0.00"
                    step="0.01"
                    min="0"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    APR (%)
                  </label>
                  <input
                    type="number"
                    value={formData.apr}
                    onChange={(e) =>
                      handleInputChange("apr", parseFloat(e.target.value) || 0)
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                    placeholder="0.00"
                    step="0.01"
                    min="0"
                    max="100"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Min. Payment
                  </label>
                  <input
                    type="number"
                    value={formData.minimumPayment}
                    onChange={(e) =>
                      handleInputChange(
                        "minimumPayment",
                        parseFloat(e.target.value) || 0
                      )
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                    placeholder="0.00"
                    step="0.01"
                    min="0"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Due Date
                </label>
                <input
                  type="date"
                  value={formData.dueDate}
                  onChange={(e) => handleInputChange("dueDate", e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Priority
                </label>
                <select
                  value={formData.priority}
                  onChange={(e) =>
                    handleInputChange("priority", e.target.value as any)
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  required
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Notes
                </label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => handleInputChange("notes", e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  placeholder="Additional notes about this debt"
                  rows={3}
                />
              </div>

              <div className="flex space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="flex-1 px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 disabled:opacity-50 transition-colors"
                >
                  {creating ? (
                    <Loader className="h-4 w-4 animate-spin mx-auto" />
                  ) : (
                    "Add Debt"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DebtTracker;
