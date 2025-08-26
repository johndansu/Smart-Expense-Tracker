import { useState, useEffect } from "react";
import {
  Target,
  Plus,
  Edit,
  Trash2,
  TrendingUp,
  Loader,
  Calendar,
  DollarSign,
  X,
} from "lucide-react";
import { financialGoalsAPI } from "../services/api";
import { useCurrency } from "../hooks/useCurrency";
import { formatCurrencyConvertedSync } from "../utils/currency";
import toast from "react-hot-toast";

interface Goal {
  _id: string;
  name: string;
  description?: string;
  targetAmount: number;
  currentAmount: number;
  monthlyGoal: number;
  targetDate?: string;
  status: "active" | "paused" | "completed" | "cancelled";
  priority: "low" | "medium" | "high" | "urgent";
  type: string;
  createdAt: string;
  updatedAt: string;
}

interface CreateGoalForm {
  name: string;
  description: string;
  targetAmount: number;
  currentAmount: number;
  monthlyGoal: number;
  targetDate: string;
  priority: "low" | "medium" | "high" | "urgent";
  type: string;
}

const FinancialGoals = () => {
  const { currency } = useCurrency();
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [creating, setCreating] = useState(false);
  const [formData, setFormData] = useState<CreateGoalForm>({
    name: "",
    description: "",
    targetAmount: 0,
    currentAmount: 0,
    monthlyGoal: 0,
    targetDate: "",
    priority: "medium",
    type: "savings",
  });

  useEffect(() => {
    fetchGoals();
  }, []);

  const fetchGoals = async () => {
    try {
      setLoading(true);
      const response = await financialGoalsAPI.getAll();
      setGoals(response.data);
    } catch (error: any) {
      console.error("Error fetching goals:", error);
      toast.error("Failed to fetch financial goals");
      setGoals([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setCreating(true);
      const response = await financialGoalsAPI.create(formData);
      setGoals((prev) => [response.data, ...prev]);
      setShowCreateModal(false);
      setFormData({
        name: "",
        description: "",
        targetAmount: 0,
        currentAmount: 0,
        monthlyGoal: 0,
        targetDate: "",
        priority: "medium",
        type: "savings",
      });
      toast.success("Financial goal created successfully");
    } catch (error: any) {
      console.error("Error creating goal:", error);
      toast.error("Failed to create financial goal");
    } finally {
      setCreating(false);
    }
  };

  const handleInputChange = (field: keyof CreateGoalForm, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleDeleteGoal = async (goalId: string) => {
    if (window.confirm("Are you sure you want to delete this goal?")) {
      try {
        await financialGoalsAPI.delete(goalId);
        setGoals((prev) => prev.filter((goal) => goal._id !== goalId));
        toast.success("Goal deleted successfully");
      } catch (error: any) {
        console.error("Error deleting goal:", error);
        toast.error("Failed to delete goal");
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
      case "completed":
        return "text-green-600 bg-green-100 border-green-200";
      case "active":
        return "text-blue-600 bg-blue-100 border-blue-200";
      case "paused":
        return "text-yellow-600 bg-yellow-100 border-yellow-200";
      case "cancelled":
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
          <p className="mt-4 text-gray-600">Loading financial goals...</p>
        </div>
      </div>
    );
  }

  const totalTarget = goals.reduce((sum, goal) => sum + goal.targetAmount, 0);
  const totalCurrent = goals.reduce((sum, goal) => sum + goal.currentAmount, 0);
  const overallProgress =
    totalTarget > 0 ? (totalCurrent / totalTarget) * 100 : 0;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Financial Goals</h1>
          <p className="text-gray-600">
            Track your progress towards financial milestones
          </p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="btn-primary flex items-center gap-2"
        >
          <Plus className="h-4 w-4" />
          Add Goal
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-blue-600">Total Target</p>
              <p className="text-2xl font-bold text-blue-700">
                {formatCurrencyConvertedSync(totalTarget, currency, "USD")}
              </p>
            </div>
            <Target className="h-8 w-8 text-blue-500" />
          </div>
        </div>

        <div className="bg-green-50 p-4 rounded-lg border border-green-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-green-600">Total Saved</p>
              <p className="text-2xl font-bold text-green-700">
                {formatCurrencyConvertedSync(totalCurrent, currency, "USD")}
              </p>
            </div>
            <TrendingUp className="h-8 w-8 text-green-500" />
          </div>
        </div>

        <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-purple-600">Overall Progress</p>
              <p className="text-2xl font-bold text-purple-700">
                {overallProgress.toFixed(1)}%
              </p>
            </div>
            <Target className="h-8 w-8 text-purple-500" />
          </div>
        </div>

        <div className="bg-orange-50 p-4 rounded-lg border border-orange-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-orange-600">Active Goals</p>
              <p className="text-2xl font-bold text-orange-700">
                {goals.filter((g) => g.status === "active").length}
              </p>
            </div>
            <TrendingUp className="h-8 w-8 text-orange-500" />
          </div>
        </div>
      </div>

      {/* Goals Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {goals.length === 0 ? (
          <div className="col-span-full text-center py-12">
            <Target className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No financial goals yet
            </h3>
            <p className="text-gray-500 mb-4">
              Start setting financial goals to track your progress and stay
              motivated
            </p>
            <button
              onClick={() => setShowCreateModal(true)}
              className="btn-primary"
            >
              <Plus className="h-4 w-4 mr-2" />
              Create Your First Goal
            </button>
          </div>
        ) : (
          goals.map((goal) => {
            const progress =
              goal.targetAmount > 0
                ? (goal.currentAmount / goal.targetAmount) * 100
                : 0;
            const remaining = goal.targetAmount - goal.currentAmount;
            const monthsRemaining =
              goal.monthlyGoal > 0
                ? Math.ceil(remaining / goal.monthlyGoal)
                : 0;

            return (
              <div
                key={goal._id}
                className="bg-white p-6 rounded-lg shadow-sm border hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900 mb-1">
                      {goal.name}
                    </h3>
                    {goal.description && (
                      <p className="text-sm text-gray-600 mb-2">
                        {goal.description}
                      </p>
                    )}
                    <div className="flex items-center space-x-2">
                      <span
                        className={`px-2 py-1 text-xs font-medium rounded-full ${getPriorityColor(
                          goal.priority
                        )}`}
                      >
                        {goal.priority.toUpperCase()}
                      </span>
                      <span
                        className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(
                          goal.status
                        )}`}
                      >
                        {goal.status.toUpperCase()}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => {}} // TODO: Implement edit
                      className="p-2 text-gray-400 hover:text-blue-600 transition-colors"
                      title="Edit goal"
                    >
                      <Edit className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteGoal(goal._id)}
                      className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                      title="Delete goal"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Progress</span>
                    <span className="font-medium">{progress.toFixed(1)}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full transition-all duration-300 ${
                        progress >= 100 ? "bg-green-500" : "bg-primary-600"
                      }`}
                      style={{ width: `${Math.min(progress, 100)}%` }}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <span className="text-gray-600">Current</span>
                      <p className="font-medium text-gray-900">
                        {formatCurrencyConvertedSync(
                          goal.currentAmount,
                          currency,
                          "USD"
                        )}
                      </p>
                    </div>
                    <div>
                      <span className="text-gray-600">Target</span>
                      <p className="font-medium text-gray-900">
                        {formatCurrencyConvertedSync(
                          goal.targetAmount,
                          currency,
                          "USD"
                        )}
                      </p>
                    </div>
                    <div>
                      <span className="text-gray-600">Monthly Goal</span>
                      <p className="font-medium text-gray-900">
                        {formatCurrencyConvertedSync(
                          goal.monthlyGoal,
                          currency,
                          "USD"
                        )}
                      </p>
                    </div>
                    <div>
                      <span className="text-gray-600">Remaining</span>
                      <p className="font-medium text-gray-900">
                        {formatCurrencyConvertedSync(
                          remaining,
                          currency,
                          "USD"
                        )}
                      </p>
                    </div>
                  </div>

                  {goal.targetDate && (
                    <div className="flex items-center space-x-2 text-sm text-gray-500">
                      <Calendar className="h-4 w-4" />
                      <span>
                        Target: {new Date(goal.targetDate).toLocaleDateString()}
                      </span>
                    </div>
                  )}

                  {monthsRemaining > 0 && (
                    <div className="text-sm text-gray-500">
                      <span>
                        Estimated completion: {monthsRemaining} month
                        {monthsRemaining !== 1 ? "s" : ""}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Create Goal Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-gray-900">
                Create Financial Goal
              </h2>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateGoal} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Goal Name
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => handleInputChange("name", e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  placeholder="e.g., Emergency Fund"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) =>
                    handleInputChange("description", e.target.value)
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  placeholder="Describe your goal"
                  rows={3}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Goal Type
                </label>
                <select
                  value={formData.type}
                  onChange={(e) => handleInputChange("type", e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  required
                >
                  <option value="savings">Savings</option>
                  <option value="debt_payoff">Debt Payoff</option>
                  <option value="investment">Investment</option>
                  <option value="emergency_fund">Emergency Fund</option>
                  <option value="vacation">Vacation</option>
                  <option value="house">House Down Payment</option>
                  <option value="car">Car Purchase</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Target Amount
                  </label>
                  <input
                    type="number"
                    value={formData.targetAmount}
                    onChange={(e) =>
                      handleInputChange(
                        "targetAmount",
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
                    Current Amount
                  </label>
                  <input
                    type="number"
                    value={formData.currentAmount}
                    onChange={(e) =>
                      handleInputChange(
                        "currentAmount",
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
                  Monthly Goal
                </label>
                <input
                  type="number"
                  value={formData.monthlyGoal}
                  onChange={(e) =>
                    handleInputChange(
                      "monthlyGoal",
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
                  Target Date
                </label>
                <input
                  type="date"
                  value={formData.targetDate}
                  onChange={(e) =>
                    handleInputChange("targetDate", e.target.value)
                  }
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
                    "Create Goal"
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

export default FinancialGoals;
