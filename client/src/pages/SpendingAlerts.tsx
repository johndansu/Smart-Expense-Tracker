import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Clock,
  Shield,
  Zap,
  Target,
  CreditCard,
  PiggyBank,
  X,
  CheckCircle,
  Info,
  Loader,
  Plus,
} from "lucide-react";
import { useCurrency } from "../hooks/useCurrency";
import { formatCurrencyConvertedSync } from "../utils/currency";
import { spendingAlertsAPI } from "../services/api";
import toast from "react-hot-toast";

interface Alert {
  _id: string;
  type: "overspending" | "budget_limit" | "unusual_spending" | "category_alert";
  severity: "low" | "medium" | "high" | "critical";
  title: string;
  message: string;
  amount: number;
  categoryId?: {
    _id: string;
    name: string;
  };
  isRead: boolean;
  isDismissed: boolean;
  actionRequired: boolean;
  createdAt: string;
  updatedAt: string;
}

interface CreateAlertForm {
  type: "overspending" | "budget_limit" | "unusual_spending" | "category_alert";
  severity: "low" | "medium" | "high" | "critical";
  title: string;
  message: string;
  amount: number;
  actionRequired: boolean;
}

const SpendingAlerts = () => {
  const { currency } = useCurrency();
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "unread" | "critical">("all");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [creating, setCreating] = useState(false);
  const [formData, setFormData] = useState<CreateAlertForm>({
    type: "overspending",
    severity: "medium",
    title: "",
    message: "",
    amount: 0,
    actionRequired: false,
  });

  // Fetch alerts from API
  useEffect(() => {
    fetchAlerts();
  }, []);

  const fetchAlerts = async () => {
    try {
      setLoading(true);
      const response = await spendingAlertsAPI.getAll();
      setAlerts(response.data);
    } catch (error: any) {
      console.error("Error fetching alerts:", error);
      toast.error("Failed to fetch spending alerts");
      // Fallback to empty array
      setAlerts([]);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsRead = async (alertId: string) => {
    try {
      await spendingAlertsAPI.markAsRead(alertId);
      // Update local state
      setAlerts((prev) =>
        prev.map((alert) =>
          alert._id === alertId ? { ...alert, isRead: true } : alert
        )
      );
      toast.success("Alert marked as read");
    } catch (error: any) {
      console.error("Error marking alert as read:", error);
      toast.error("Failed to mark alert as read");
    }
  };

  const handleDismiss = async (alertId: string) => {
    try {
      await spendingAlertsAPI.dismiss(alertId);
      // Remove from local state
      setAlerts((prev) => prev.filter((alert) => alert._id !== alertId));
      toast.success("Alert dismissed");
    } catch (error: any) {
      console.error("Error dismissing alert:", error);
      toast.error("Failed to dismiss alert");
    }
  };

  const handleCreateAlert = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setCreating(true);
      const response = await spendingAlertsAPI.create(formData);
      setAlerts((prev) => [response.data, ...prev]);
      setShowCreateModal(false);
      setFormData({
        type: "overspending",
        severity: "medium",
        title: "",
        message: "",
        amount: 0,
        actionRequired: false,
      });
      toast.success("Spending alert created successfully");
    } catch (error: any) {
      console.error("Error creating alert:", error);
      toast.error("Failed to create spending alert");
    } finally {
      setCreating(false);
    }
  };

  const handleInputChange = (field: keyof CreateAlertForm, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  // Filter alerts based on current filter
  const filteredAlerts = alerts.filter((alert) => {
    if (filter === "unread") return !alert.isRead;
    if (filter === "critical") return alert.severity === "critical";
    return true;
  });

  // Loading state
  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <Loader className="animate-spin h-12 w-12 text-primary-600 mx-auto" />
          <p className="mt-4 text-gray-600">Loading spending alerts...</p>
        </div>
      </div>
    );
  }

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "critical":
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

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "overspending":
        return <TrendingUp className="h-5 w-5" />;
      case "budget_limit":
        return <Target className="h-5 w-5" />;
      case "unusual_spending":
        return <AlertTriangle className="h-5 w-5" />;
      case "category_alert":
        return <CreditCard className="h-5 w-5" />;
      default:
        return <Info className="h-5 w-5" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Spending Alerts</h1>
          <p className="text-gray-600">
            Stay informed about your spending patterns and budget status
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setShowCreateModal(true)}
            className="btn-primary flex items-center gap-2"
          >
            <Plus className="h-4 w-4" />
            Create Alert
          </button>
          <button
            onClick={fetchAlerts}
            className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
            title="Refresh alerts"
          >
            <Clock className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
        {[
          { key: "all", label: "All Alerts", count: alerts.length },
          {
            key: "unread",
            label: "Unread",
            count: alerts.filter((a) => !a.isRead).length,
          },
          {
            key: "critical",
            label: "Critical",
            count: alerts.filter((a) => a.severity === "critical").length,
          },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setFilter(tab.key as any)}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              filter === tab.key
                ? "bg-white text-primary-600 shadow-sm"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            {tab.label} ({tab.count})
          </button>
        ))}
      </div>

      {/* Alerts List */}
      <div className="space-y-4">
        {filteredAlerts.length === 0 ? (
          <div className="text-center py-12">
            <Shield className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No alerts
            </h3>
            <p className="text-gray-500 mb-4">
              {filter === "all"
                ? "You're all caught up! No spending alerts at the moment."
                : filter === "unread"
                ? "No unread alerts to show."
                : "No critical alerts to show."}
            </p>
            <button
              onClick={() => setShowCreateModal(true)}
              className="btn-primary"
            >
              <Plus className="h-4 w-4 mr-2" />
              Create Your First Alert
            </button>
          </div>
        ) : (
          filteredAlerts.map((alert) => (
            <motion.div
              key={alert._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className={`bg-white rounded-lg border p-6 ${
                alert.isRead ? "opacity-75" : ""
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-4">
                  <div
                    className={`p-3 rounded-lg ${getSeverityColor(
                      alert.severity
                    )}`}
                  >
                    {getTypeIcon(alert.type)}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <h3 className="text-lg font-semibold text-gray-900">
                        {alert.title}
                      </h3>
                      <span
                        className={`px-2 py-1 text-xs font-medium rounded-full ${getSeverityColor(
                          alert.severity
                        )}`}
                      >
                        {alert.severity.toUpperCase()}
                      </span>
                    </div>
                    <p className="text-gray-600 mb-3">{alert.message}</p>
                    <div className="flex items-center space-x-4 text-sm text-gray-500">
                      {alert.amount && (
                        <div className="flex items-center space-x-1">
                          <DollarSign className="h-4 w-4" />
                          <span>
                            {formatCurrencyConvertedSync(
                              alert.amount,
                              currency,
                              "USD"
                            )}
                          </span>
                        </div>
                      )}
                      {alert.categoryId && (
                        <div className="flex items-center space-x-1">
                          <CreditCard className="h-4 w-4" />
                          <span>{alert.categoryId.name}</span>
                        </div>
                      )}
                      <div className="flex items-center space-x-1">
                        <Clock className="h-4 w-4" />
                        <span>
                          {new Date(alert.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  {!alert.isRead && (
                    <button
                      onClick={() => handleMarkAsRead(alert._id)}
                      className="p-2 text-gray-400 hover:text-green-600 transition-colors"
                      title="Mark as read"
                    >
                      <CheckCircle className="h-5 w-5" />
                    </button>
                  )}
                  <button
                    onClick={() => handleDismiss(alert._id)}
                    className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                    title="Dismiss alert"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>

      {/* Smart Spending Tips */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-6">
        <div className="flex items-center space-x-3 mb-4">
          <div className="p-3 bg-blue-100 rounded-full">
            <Zap className="h-6 w-6 text-blue-600" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-blue-800">
              Smart Spending Tips
            </h2>
            <p className="text-blue-700">
              Proactive strategies to avoid future alerts
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white p-4 rounded-lg border border-blue-200">
            <h3 className="font-semibold text-blue-800 mb-2">
              💰 Set Realistic Budgets
            </h3>
            <p className="text-blue-700 text-sm">
              Review your spending patterns and set achievable monthly budgets
              for each category
            </p>
          </div>
          <div className="bg-white p-4 rounded-lg border border-blue-200">
            <h3 className="font-semibold text-blue-800 mb-2">
              📱 Use Spending Limits
            </h3>
            <p className="text-blue-700 text-sm">
              Set daily or weekly spending limits to prevent impulse purchases
            </p>
          </div>
          <div className="bg-white p-4 rounded-lg border border-blue-200">
            <h3 className="font-semibold text-blue-800 mb-2">
              🔔 Enable Notifications
            </h3>
            <p className="text-blue-700 text-sm">
              Get real-time alerts when approaching budget limits
            </p>
          </div>
          <div className="bg-white p-4 rounded-lg border border-blue-200">
            <h3 className="font-semibold text-blue-800 mb-2">
              📊 Regular Reviews
            </h3>
            <p className="text-blue-700 text-sm">
              Weekly spending reviews help identify patterns and adjust budgets
            </p>
          </div>
        </div>
      </div>

      {/* Create Alert Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-gray-900">
                Create Spending Alert
              </h2>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateAlert} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Alert Type
                </label>
                <select
                  value={formData.type}
                  onChange={(e) =>
                    handleInputChange("type", e.target.value as any)
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  required
                >
                  <option value="overspending">Overspending</option>
                  <option value="budget_limit">Budget Limit</option>
                  <option value="unusual_spending">Unusual Spending</option>
                  <option value="category_alert">Category Alert</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Severity
                </label>
                <select
                  value={formData.severity}
                  onChange={(e) =>
                    handleInputChange("severity", e.target.value as any)
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  required
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="critical">Critical</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Title
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => handleInputChange("title", e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  placeholder="Enter alert title"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Message
                </label>
                <textarea
                  value={formData.message}
                  onChange={(e) => handleInputChange("message", e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  placeholder="Enter alert message"
                  rows={3}
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Amount
                </label>
                <input
                  type="number"
                  value={formData.amount}
                  onChange={(e) =>
                    handleInputChange("amount", parseFloat(e.target.value) || 0)
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  placeholder="0.00"
                  step="0.01"
                  min="0"
                  required
                />
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="actionRequired"
                  checked={formData.actionRequired}
                  onChange={(e) =>
                    handleInputChange("actionRequired", e.target.checked)
                  }
                  className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                />
                <label
                  htmlFor="actionRequired"
                  className="ml-2 block text-sm text-gray-900"
                >
                  Action Required
                </label>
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
                    "Create Alert"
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

export default SpendingAlerts;
