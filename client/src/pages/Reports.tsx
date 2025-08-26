import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  BarChart3,
  TrendingUp,
  Calendar,
  Download,
  Loader,
  Filter,
} from "lucide-react";
import { reportsAPI } from "../services/api";
import toast from "react-hot-toast";
import { useCurrency } from "../hooks/useCurrency";
import { formatCurrency, formatCurrencyConvertedSync } from "../utils/currency";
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

const Reports = () => {
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState("month");
  const [summaryData, setSummaryData] = useState<any>(null);
  const [trendsData, setTrendsData] = useState<any>(null);
  const [categoriesData, setCategoriesData] = useState<any>(null);
  const { currency } = useCurrency();

  useEffect(() => {
    fetchReportsData();
  }, [timeRange]);

  const fetchReportsData = async () => {
    try {
      setLoading(true);
      const [summary, trends, categories] = await Promise.all([
        reportsAPI.getSummary({ timeRange }),
        reportsAPI.getTrends({ period: "monthly", months: 6 }),
        reportsAPI.getCategories({ timeRange }),
      ]);

      setSummaryData(summary.data);
      setTrendsData(trends.data);
      setCategoriesData(categories.data);
    } catch (error: any) {
      toast.error("Failed to fetch reports data");
      console.error("Error fetching reports:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <Loader className="animate-spin h-12 w-12 text-primary-600 mx-auto" />
          <p className="mt-4 text-gray-600">Loading reports...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Reports</h1>
          <p className="text-gray-600">
            Analyze your spending patterns and trends
          </p>
        </div>
        <div className="mt-4 sm:mt-0 flex gap-3">
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="input-field w-auto"
          >
            <option value="week">This Week</option>
            <option value="month">This Month</option>
            <option value="quarter">This Quarter</option>
            <option value="year">This Year</option>
          </select>
          <button
            onClick={fetchReportsData}
            className="btn-secondary flex items-center gap-2"
          >
            <Filter className="h-4 w-4" />
            Refresh
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card hover:shadow-medium transition-shadow duration-200"
        >
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-primary-100 rounded-lg">
              <BarChart3 className="h-6 w-6 text-primary-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Total Spent</h3>
              <p className="text-2xl font-bold text-primary-600">
                {formatCurrencyConvertedSync(
                  summaryData?.summary?.totalSpent || 0,
                  currency,
                  "USD"
                )}
              </p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="card hover:shadow-medium transition-shadow duration-200"
        >
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-success-100 rounded-lg">
              <TrendingUp className="h-6 w-6 text-success-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Total Expenses</h3>
              <p className="text-2xl font-bold text-success-600">
                {summaryData?.summary?.totalExpenses || 0}
              </p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="card hover:shadow-medium transition-shadow duration-200"
        >
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-warning-100 rounded-lg">
              <Calendar className="h-6 w-6 text-warning-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Avg. Expense</h3>
              <p className="text-2xl font-bold text-warning-600">
                {formatCurrencyConvertedSync(
                  summaryData?.summary?.avgExpense || 0,
                  currency,
                  "USD"
                )}
              </p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="card hover:shadow-medium transition-shadow duration-200"
        >
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-purple-100 rounded-lg">
              <div className="w-6 h-6 rounded-full bg-purple-600 flex items-center justify-center">
                <span className="text-white text-xs font-bold">$</span>
              </div>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Categories</h3>
              <p className="text-2xl font-bold text-purple-600">
                {categoriesData?.categories?.length || 0}
              </p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Spending Trends Chart */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Spending Trends
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={trendsData?.trends || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
              <XAxis dataKey="period" stroke="#6B7280" />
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
                dataKey="total"
                stroke="#3B82F6"
                strokeWidth={3}
                dot={{ fill: "#3B82F6", strokeWidth: 2, r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Category Breakdown Chart */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Category Breakdown
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={categoriesData?.categories || []}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={5}
                dataKey="spent"
              >
                {(categoriesData?.categories || []).map(
                  (category: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={category.color} />
                  )
                )}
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
            {(categoriesData?.categories || []).map((category: any) => (
              <div
                key={category.id}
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
                  {formatCurrencyConvertedSync(
                    category.spent || 0,
                    currency,
                    "USD"
                  )}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">
            Category Analysis
          </h3>
          <button
            onClick={() => {
              // Create CSV export of category analysis
              const csvContent = [
                [
                  "Category",
                  "Amount Spent",
                  "Budget",
                  "Percentage",
                  "Expense Count",
                ],
                ...(categoriesData?.categories || []).map((category: any) => [
                  category.name,
                  category.spent || 0,
                  category.budget || 0,
                  `${(category.percentage || 0).toFixed(1)}%`,
                  category.count || 0,
                ]),
              ]
                .map((row) => row.join(","))
                .join("\n");

              const blob = new Blob([csvContent], { type: "text/csv" });
              const url = window.URL.createObjectURL(blob);
              const a = document.createElement("a");
              a.href = url;
              a.download = `category-analysis-${
                new Date().toISOString().split("T")[0]
              }.csv`;
              a.click();
              window.URL.revokeObjectURL(url);
              toast.success("Category analysis exported successfully!");
            }}
            className="btn-secondary flex items-center gap-2"
          >
            <Download className="h-4 w-4" />
            Export
          </button>
        </div>
        <div className="space-y-3">
          {categoriesData?.categories?.length > 0 ? (
            categoriesData.categories.map((category: any) => (
              <div
                key={category.id}
                className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
              >
                <div className="flex items-center space-x-4">
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: category.color }}
                  >
                    <span className="text-white font-semibold">
                      {category.name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{category.name}</p>
                    <p className="text-sm text-gray-500">
                      {category.count} expenses •{" "}
                      {category.percentage?.toFixed(1) || 0}% of total
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-gray-900">
                    {formatCurrencyConvertedSync(
                      category.spent || 0,
                      currency,
                      "USD"
                    )}
                  </p>
                  <p className="text-sm text-gray-500">
                    Budget:{" "}
                    {formatCurrencyConvertedSync(
                      category.budget || 0,
                      currency,
                      "USD"
                    )}
                  </p>
                  {category.overBudget && (
                    <span className="text-xs text-red-600 font-medium">
                      Over Budget
                    </span>
                  )}
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-500">
                No spending data available for the selected period
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Reports;
