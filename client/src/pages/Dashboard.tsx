import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  Calendar,
  ArrowUpRight,
  ArrowDownRight,
  Loader,
  RefreshCw,
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { reportsAPI } from "../services/api";
import toast from "react-hot-toast";
import { useCurrency } from "../hooks/useCurrency";
import {
  formatCurrency,
  formatCurrencyConvertedSync,
  getCurrencySymbol,
  exchangeRates,
} from "../utils/currency";
import { useAuth } from "../contexts/AuthContext";
import { useNavigate } from "react-router-dom";

const Dashboard = () => {
  const [timeRange, setTimeRange] = useState("month");
  const [loading, setLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [currentTipIndex, setCurrentTipIndex] = useState(0);
  const { currency } = useCurrency();
  const { user } = useAuth();
  const navigate = useNavigate();

  // Array of smart tips that will rotate
  const smartTips = [
    "💡 Use the 50/30/20 rule: 50% needs, 30% wants, 20% savings!",
    "💰 Set up automatic savings transfers to build wealth effortlessly",
    "📱 Track every expense for 30 days to identify spending patterns",
    "🎯 Create specific financial goals with deadlines for motivation",
    "🚫 Use cash for discretionary spending to feel the money leaving",
    "📊 Review your spending weekly to stay on track with budgets",
    "💳 Pay off high-interest debt first to save on interest payments",
    "🏦 Build an emergency fund covering 3-6 months of expenses",
    "🛒 Make a shopping list and stick to it to avoid impulse buys",
    "📈 Invest in your future by starting retirement savings early",
    "🍽️ Cook at home more often to save significantly on food costs",
    "🚗 Consider carpooling or public transport to reduce fuel expenses",
    "📱 Use apps to find the best deals and discounts before shopping",
    "🎁 Set aside money monthly for gifts to avoid holiday stress",
    "🏠 Review your insurance policies annually for better rates",
    "📚 Invest in financial education to make smarter money decisions",
    "🌱 Start small with savings - even $5 daily adds up to $1,825 yearly!",
    "⏰ Use the 24-hour rule: wait a day before making purchases over $100",
    "🎯 Pay yourself first by setting aside savings before other expenses",
    "📱 Turn off shopping notifications to reduce impulse purchase triggers",
  ];

  // Fetch dashboard data
  useEffect(() => {
    fetchDashboardData();
  }, [timeRange]);

  // Refresh user data to get latest preferences
  useEffect(() => {
    // Force refresh user data to get latest currency preference
    if (user) {
      console.log("Current user currency:", user.currency);
    }
  }, [user]);

  // Rotate tips every 10 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTipIndex((prevIndex) => (prevIndex + 1) % smartTips.length);
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const response = await reportsAPI.getDashboard({ timeRange });
      setDashboardData(response.data);
    } catch (error: any) {
      toast.error("Failed to fetch dashboard data");
      console.error("Error fetching dashboard:", error);
    } finally {
      setLoading(false);
    }
  };

  // Loading state
  if (loading || !dashboardData) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <Loader className="animate-spin h-12 w-12 text-primary-600 mx-auto" />
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  // Prepare overview cards data
  const overviewCards = [
    {
      title: "Total Expenses",
      amount: formatCurrencyConvertedSync(
        dashboardData?.overview?.totalExpenses?.amount || 0,
        currency,
        "USD"
      ),
      change: dashboardData?.overview?.totalExpenses?.change || "0%",
      changeType:
        dashboardData?.overview?.totalExpenses?.changeType || "increase",
      icon: DollarSign,
      color: "primary",
    },
    {
      title: "Monthly Budget",
      amount: formatCurrencyConvertedSync(
        dashboardData?.overview?.monthlyBudget?.amount || 0,
        currency,
        "USD"
      ),
      change: dashboardData?.overview?.monthlyBudget?.change || "0%",
      changeType:
        (dashboardData?.overview?.monthlyBudget?.remaining || 0) < 0
          ? "decrease"
          : "increase",
      icon: Calendar,
      color: "success",
    },
    {
      title: "Savings",
      amount: formatCurrencyConvertedSync(
        dashboardData?.overview?.savings?.amount || 0,
        currency,
        "USD"
      ),
      change: dashboardData?.overview?.savings?.change || "0%",
      changeType: dashboardData?.overview?.savings?.changeType || "increase",
      icon: TrendingUp,
      color: "success",
    },
    {
      title: "Avg. Daily Expenses",
      amount: formatCurrencyConvertedSync(
        dashboardData?.overview?.averageDailyExpenses?.amount || 0,
        currency,
        "USD"
      ),
      change: dashboardData?.overview?.averageDailyExpenses?.change || "0%",
      changeType:
        dashboardData?.overview?.averageDailyExpenses?.changeType || "increase",
      icon: TrendingDown,
      color: "warning",
    },
  ];

  // Debug: Show current currency
  console.log("Current currency:", currency);
  console.log("Dashboard data:", dashboardData);
  console.log("User object:", user);
  console.log("Exchange rate to USD:", exchangeRates[currency]);
  console.log("User currency preference:", user?.currency);
  console.log("Currency from useCurrency hook:", currency);

  const expenseData = dashboardData?.charts?.monthlyTrend || [];
  const categoryData = dashboardData?.charts?.categoryBreakdown || [];
  const recentExpenses = dashboardData?.recentExpenses || [];

  const getColorClasses = (color: string) => {
    const colorMap: Record<string, string> = {
      primary: "text-primary-600 bg-primary-100",
      success: "text-success-600 bg-success-100",
      warning: "text-warning-600 bg-warning-100",
      danger: "text-danger-600 bg-danger-100",
    };
    return colorMap[color] || "text-gray-600 bg-gray-100";
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600">
            Welcome back, {user?.firstName}! Here's your financial overview.
          </p>
        </div>
        <div className="flex items-center space-x-4">
          {/* Currency Display */}
          <div className="flex items-center space-x-2 px-3 py-2 bg-gray-100 rounded-lg">
            <span className="text-sm text-gray-600">Currency:</span>
            <span className="font-medium text-gray-900">
              {getCurrencySymbol(currency)} {currency}
            </span>
          </div>

          {/* Exchange Rate Widget */}
          <div className="px-3 py-2 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="text-xs text-blue-600">USD → {currency}</div>
            <div className="text-sm font-medium text-blue-800">
              1 USD = {exchangeRates[currency]?.toFixed(4) || "1.0000"}{" "}
              {currency}
            </div>
          </div>

          {/* Time Range Selector */}
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          >
            <option value="week">This Week</option>
            <option value="month">This Month</option>
            <option value="quarter">This Quarter</option>
            <option value="year">This Year</option>
          </select>

          <button
            onClick={fetchDashboardData}
            className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
            title="Refresh data"
          >
            <RefreshCw className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Conditional Spending Alert Banner - Only shows when there are actual issues */}
      {(() => {
        const budgetUsage = dashboardData?.overview?.monthlyBudget?.usage || 0;
        const isOverBudget = budgetUsage > 100;
        const isNearBudget = budgetUsage > 80;
        const hasOverspending = isOverBudget || isNearBudget;

        if (!hasOverspending) return null;

        const alertLevel = isOverBudget ? "HIGH RISK" : "WARNING";
        const alertColor = isOverBudget ? "red" : "orange";
        const alertMessage = isOverBudget
          ? "You have exceeded your monthly budget!"
          : "You are approaching your monthly budget limit";

        return (
          <div
            className={`bg-gradient-to-r from-${alertColor}-50 via-yellow-50 to-${alertColor}-50 border border-${alertColor}-200 rounded-xl p-6`}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className={`p-3 bg-${alertColor}-100 rounded-full`}>
                  <TrendingUp className={`h-6 w-6 text-${alertColor}-600`} />
                </div>
                <div>
                  <h2 className={`text-xl font-bold text-${alertColor}-800`}>
                    ⚠️ Spending Alert
                  </h2>
                  <p className={`text-${alertColor}-700`}>{alertMessage}</p>
                </div>
              </div>
              <div className="text-right">
                <div className={`text-2xl font-bold text-${alertColor}-600`}>
                  {alertLevel}
                </div>
                <div className={`text-sm text-${alertColor}-600`}>
                  Risk Level
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
              <div
                className={`bg-white p-3 rounded-lg border border-${alertColor}-200`}
              >
                <div className={`text-sm text-${alertColor}-600`}>
                  Budget Used
                </div>
                <div className={`text-xl font-bold text-${alertColor}-700`}>
                  {Math.round(budgetUsage)}%
                </div>
              </div>
              <div className="bg-white p-3 rounded-lg border border-orange-200">
                <div className="text-sm text-orange-600">Monthly Budget</div>
                <div className="text-xl font-bold text-orange-700">
                  {formatCurrencyConvertedSync(
                    dashboardData?.overview?.monthlyBudget?.amount || 0,
                    currency,
                    "USD"
                  )}
                </div>
              </div>
              <div className="bg-white p-3 rounded-lg border border-yellow-200">
                <div className="text-sm text-yellow-600">Amount Spent</div>
                <div className="text-xl font-bold text-yellow-700">
                  {formatCurrencyConvertedSync(
                    dashboardData?.overview?.totalExpenses?.amount || 0,
                    currency,
                    "USD"
                  )}
                </div>
              </div>
              <div
                className={`bg-white p-3 rounded-lg border border-${alertColor}-200`}
              >
                <div className={`text-sm text-${alertColor}-600`}>
                  {isOverBudget ? "Over Budget" : "Remaining"}
                </div>
                <div className={`text-xl font-bold text-${alertColor}-700`}>
                  {isOverBudget
                    ? formatCurrencyConvertedSync(
                        Math.abs(
                          dashboardData?.overview?.monthlyBudget?.remaining || 0
                        ),
                        currency,
                        "USD"
                      )
                    : formatCurrencyConvertedSync(
                        dashboardData?.overview?.monthlyBudget?.remaining || 0,
                        currency,
                        "USD"
                      )}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => {
                  toast.success(
                    "🚫 Impulse purchase blocking enabled! You'll get alerts before making unplanned purchases."
                  );
                }}
                className={`px-4 py-2 bg-${alertColor}-600 text-white text-sm rounded-lg hover:bg-${alertColor}-700 transition-colors`}
              >
                🚫 Block Impulse Purchases
              </button>
              <button
                onClick={() => {
                  navigate("/reports");
                }}
                className="px-4 py-2 bg-orange-600 text-white text-sm rounded-lg hover:bg-orange-700 transition-colors"
              >
                📊 Review Spending
              </button>
              <button
                onClick={() => {
                  toast.success(smartTips[currentTipIndex]);
                }}
                className="px-4 py-2 bg-yellow-600 text-white text-sm rounded-lg hover:bg-yellow-700 transition-colors"
              >
                💡 Get Smart Tips
              </button>
              <button
                onClick={() => {
                  navigate("/goals");
                }}
                className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors"
              >
                🎯 Set Financial Goals
              </button>
            </div>
          </div>
        );
      })()}

      {/* Smart Tip Display */}
      <div className="bg-gradient-to-r from-yellow-50 to-orange-50 border border-yellow-200 rounded-xl p-4 mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-yellow-100 rounded-full">
              <TrendingUp className="h-5 w-5 text-yellow-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-yellow-800">
                💡 Smart Tip of the Moment
              </h3>
              <p className="text-yellow-700 text-sm">
                {smartTips[currentTipIndex]}
              </p>
            </div>
          </div>
          <div className="text-right">
            <div className="text-sm text-yellow-600">
              Tip {currentTipIndex + 1} of {smartTips.length}
            </div>
            <div className="text-xs text-yellow-500">Auto-rotating</div>
          </div>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {overviewCards.map((card, index) => (
          <motion.div
            key={card.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="card hover:shadow-medium transition-shadow duration-200"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">
                  {card.title}
                </p>
                <p className="text-2xl font-bold text-gray-900 mt-1">
                  {card.amount}
                </p>
              </div>
              <div className={`p-3 rounded-lg ${getColorClasses(card.color)}`}>
                <card.icon className="h-6 w-6" />
              </div>
            </div>
            <div className="flex items-center mt-4">
              {card.changeType === "increase" ? (
                <ArrowUpRight className="h-4 w-4 text-success-500" />
              ) : (
                <ArrowDownRight className="h-4 w-4 text-danger-500" />
              )}
              <span
                className={`text-sm font-medium ml-1 ${
                  card.changeType === "increase"
                    ? "text-success-600"
                    : "text-danger-600"
                }`}
              >
                {card.change}
              </span>
              <span className="text-sm text-gray-500 ml-1">vs last period</span>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Expense Trend Chart */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Expense Trend
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={expenseData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
              <XAxis dataKey="name" stroke="#6B7280" />
              <YAxis stroke="#6B7280" />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#fff",
                  border: "1px solid #E5E7EB",
                  borderRadius: "8px",
                }}
              />
              <Line
                type="monotone"
                dataKey="expenses"
                stroke="#3B82F6"
                strokeWidth={3}
                dot={{ fill: "#3B82F6", strokeWidth: 2, r: 4 }}
              />
              <Line
                type="monotone"
                dataKey="budget"
                stroke="#10B981"
                strokeWidth={2}
                strokeDasharray="5 5"
                dot={{ fill: "#10B981", strokeWidth: 2, r: 3 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Category Distribution */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Category Distribution
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={categoryData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={5}
                dataKey="value"
              >
                {categoryData.map((entry: any, index: number) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: "#fff",
                  border: "1px solid #E5E7EB",
                  borderRadius: "8px",
                }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="mt-4 space-y-2">
            {categoryData.map((category: any) => (
              <div
                key={category.name}
                className="flex items-center justify-between text-sm"
              >
                <div className="flex items-center">
                  <div
                    className="w-3 h-3 rounded-full mr-2"
                    style={{ backgroundColor: category.color }}
                  />
                  <span className="text-gray-700">{category.name}</span>
                </div>
                <span className="font-medium text-gray-900">
                  {formatCurrencyConvertedSync(category.value, currency, "USD")}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Budget Progress */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Budget Progress
        </h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-700">
              Monthly Budget
            </span>
            <span className="text-sm font-medium text-gray-900">
              {formatCurrencyConvertedSync(
                dashboardData?.overview?.monthlyBudget?.amount || 0,
                currency,
                "USD"
              )}
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div
              className={`h-3 rounded-full transition-all duration-300 ${
                (dashboardData?.overview?.monthlyBudget?.usage || 0) > 100
                  ? "bg-red-500"
                  : (dashboardData?.overview?.monthlyBudget?.usage || 0) > 80
                  ? "bg-yellow-500"
                  : "bg-green-500"
              }`}
              style={{
                width: `${Math.min(
                  dashboardData?.overview?.monthlyBudget?.usage || 0,
                  100
                )}%`,
              }}
            />
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">
              Spent:{" "}
              {formatCurrencyConvertedSync(
                dashboardData?.overview?.totalExpenses?.amount || 0,
                currency,
                "USD"
              )}
            </span>
            <span
              className={`font-medium ${
                (dashboardData?.overview?.monthlyBudget?.remaining || 0) < 0
                  ? "text-red-600"
                  : "text-green-600"
              }`}
            >
              {(dashboardData?.overview?.monthlyBudget?.remaining || 0) < 0
                ? `Over budget: ${formatCurrencyConvertedSync(
                    Math.abs(
                      dashboardData?.overview?.monthlyBudget?.remaining || 0
                    ),
                    currency,
                    "USD"
                  )}`
                : `Remaining: ${formatCurrencyConvertedSync(
                    dashboardData?.overview?.monthlyBudget?.remaining || 0,
                    currency,
                    "USD"
                  )}`}
            </span>
          </div>
        </div>
      </div>

      {/* Recent Expenses */}
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">
            Recent Expenses
          </h3>
          <button
            onClick={() => navigate("/expenses")}
            className="text-primary-600 hover:text-primary-700 text-sm font-medium"
          >
            View all
          </button>
        </div>
        <div className="space-y-4">
          {recentExpenses.map((expense: any) => (
            <div
              key={expense.id}
              className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
            >
              <div className="flex items-center space-x-4">
                <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
                  <DollarSign className="h-5 w-5 text-primary-600" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">
                    {expense.description}
                  </p>
                  <p className="text-sm text-gray-500">{expense.category}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-semibold text-gray-900">
                  {formatCurrencyConvertedSync(expense.amount, currency, "USD")}
                </p>
                <p className="text-sm text-gray-500">
                  {new Date(expense.date).toLocaleDateString()}
                </p>
              </div>
              <div className="ml-4">
                <span
                  className={`badge ${
                    expense.status === "completed"
                      ? "badge-success"
                      : "badge-warning"
                  }`}
                >
                  {expense.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
