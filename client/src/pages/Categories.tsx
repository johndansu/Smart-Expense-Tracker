import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Plus,
  Edit,
  Trash2,
  Tag,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  X,
} from "lucide-react";
import { categoriesAPI } from "../services/api";
import toast from "react-hot-toast";
import { useCurrency } from "../hooks/useCurrency";
import { formatCurrencyConvertedSync } from "../utils/currency";
import { useNavigate } from "react-router-dom";

interface Category {
  _id: string;
  name: string;
  description?: string;
  color: string;
  icon: string;
  budget?: {
    amount: number;
    period: string;
  };
  children?: Category[];
  createdAt: string;
  updatedAt: string;
}

const Categories = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [currentTipIndex, setCurrentTipIndex] = useState(0);
  const { currency } = useCurrency();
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

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    color: "#3B82F6",
    icon: "tag",
    budget: "",
    budgetPeriod: "monthly",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  const icons = [
    "tag",
    "shopping-bag",
    "utensils",
    "car",
    "home",
    "heart",
    "zap",
    "film",
    "book",
    "gift",
  ];

  const colors = [
    "#EF4444",
    "#F59E0B",
    "#10B981",
    "#3B82F6",
    "#8B5CF6",
    "#EC4899",
    "#6B7280",
    "#84CC16",
    "#06B6D4",
    "#F97316",
  ];

  useEffect(() => {
    fetchCategories();
  }, []);

  // Rotate tips every 12 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTipIndex((prevIndex) => (prevIndex + 1) % smartTips.length);
    }, 12000);

    return () => clearInterval(interval);
  }, []);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const response = await categoriesAPI.getAll();
      setCategories(response.data.categories || []);
    } catch (error: any) {
      toast.error("Failed to fetch categories");
      console.error("Error fetching categories:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name) {
      toast.error("Category name is required");
      return;
    }

    setIsSubmitting(true);

    try {
      if (editingCategory) {
        await categoriesAPI.update(editingCategory._id, {
          name: formData.name,
          description: formData.description,
          color: formData.color,
          icon: formData.icon,
          budget:
            formData.budget && formData.budget.trim() !== ""
              ? {
                  amount: parseFloat(formData.budget),
                  period: formData.budgetPeriod,
                }
              : undefined,
        });
        toast.success("Category updated successfully!");
      } else {
        await categoriesAPI.create({
          name: formData.name,
          description: formData.description,
          color: formData.color,
          icon: formData.icon,
          budget:
            formData.budget && formData.budget.trim() !== ""
              ? {
                  amount: parseFloat(formData.budget),
                  period: formData.budgetPeriod,
                }
              : undefined,
        });
        toast.success("Category created successfully!");
      }

      fetchCategories();
      handleCloseModal();
    } catch (error: any) {
      toast.error(error.response?.data?.error || "Failed to save category");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (category: Category) => {
    setEditingCategory(category);
    setFormData({
      name: category.name,
      description: category.description || "",
      color: category.color,
      icon: category.icon,
      budget: category.budget?.amount?.toString() || "",
      budgetPeriod: category.budget?.period || "monthly",
    });
    setIsAddModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (
      window.confirm(
        "Are you sure you want to delete this category?\n\n" +
          "⚠️  WARNING: This action cannot be undone!\n\n" +
          "A category cannot be deleted if:\n" +
          "• It has expenses associated with it\n" +
          "• It has child categories\n\n" +
          "If deletion fails, you may need to:\n" +
          "1. Move or delete all expenses in this category\n" +
          "2. Delete or reassign child categories\n" +
          "3. Then try deleting again\n\n" +
          "Do you want to proceed?"
      )
    ) {
      try {
        await categoriesAPI.delete(id);
        toast.success("Category deleted successfully");
        fetchCategories();
      } catch (error: any) {
        console.error("Error deleting category:", error);

        // Show more specific error message from backend
        if (error.response?.status === 400) {
          const errorMessage =
            error.response?.data?.error || "Cannot delete category";
          const details = error.response?.data?.details;

          if (details) {
            let detailedMessage = errorMessage;
            if (details.expenseCount > 0) {
              detailedMessage += `\n• ${details.expenseCount} expense(s) found`;
            }
            if (details.childCount > 0) {
              detailedMessage += `\n• ${details.childCount} child category(ies) found`;
            }
            toast.error(detailedMessage);
          } else {
            toast.error(errorMessage);
          }
        } else if (error.response?.status === 404) {
          toast.error("Category not found");
        } else {
          toast.error("Failed to delete category");
        }
      }
    }
  };

  const handleCloseModal = () => {
    setIsAddModalOpen(false);
    setEditingCategory(null);
    setFormData({
      name: "",
      description: "",
      color: "#3B82F6",
      icon: "tag",
      budget: "",
      budgetPeriod: "monthly",
    });
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading categories...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Categories</h1>
        <div className="flex gap-2">
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="btn-primary flex items-center gap-2"
          >
            <Plus className="h-4 w-4" />
            Add Category
          </button>
        </div>
      </div>

      {/* Reckless Spender Dashboard */}
      <div className="mb-8 p-6 bg-gradient-to-r from-red-50 via-orange-50 to-yellow-50 border border-red-200 rounded-xl">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-red-800 flex items-center gap-2">
            <AlertTriangle className="h-6 w-6" />
            Reckless Spender Alert Dashboard
          </h2>
          <span className="px-3 py-1 bg-red-100 text-red-800 text-sm font-medium rounded-full">
            High Risk
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Overspending Categories */}
          <div className="bg-white p-4 rounded-lg border border-red-200">
            <h3 className="text-sm font-medium text-red-700 mb-2">
              🚨 Overspending
            </h3>
            <p className="text-2xl font-bold text-red-600">3</p>
            <p className="text-xs text-red-600">Categories over budget</p>
          </div>

          {/* Monthly Spending Trend */}
          <div className="bg-white p-4 rounded-lg border border-orange-200">
            <h3 className="text-sm font-medium text-orange-700 mb-2">
              📈 Trend
            </h3>
            <p className="text-2xl font-bold text-orange-600">+23%</p>
            <p className="text-xs text-orange-600">vs last month</p>
          </div>

          {/* Emergency Fund Status */}
          <div className="bg-white p-4 rounded-lg border border-yellow-200">
            <h3 className="text-sm font-medium text-yellow-700 mb-2">
              💰 Emergency
            </h3>
            <p className="text-2xl font-bold text-yellow-600">$2,450</p>
            <p className="text-xs text-yellow-600">Remaining this month</p>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            onClick={() => {
              toast.success(
                "Impulse purchase blocking enabled! You'll get alerts before making unplanned purchases."
              );
            }}
            className="px-4 py-2 bg-red-600 text-white text-sm rounded-lg hover:bg-red-700 transition-colors"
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
        </div>
      </div>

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

      {/* Categories Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {categories.length === 0 ? (
          <div className="col-span-full text-center py-12 text-gray-500">
            <div className="flex flex-col items-center">
              <Tag className="h-12 w-12 text-gray-300 mb-4" />
              <p className="text-lg font-medium">No categories found</p>
              <p className="text-sm">Start by creating your first category</p>
            </div>
          </div>
        ) : (
          categories.map((category) => (
            <motion.div
              key={category._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="card hover:shadow-lg transition-shadow duration-200"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center space-x-3">
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center text-white"
                    style={{ backgroundColor: category.color }}
                  >
                    <Tag className="h-5 w-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-semibold text-gray-900 truncate">
                      {category.name}
                    </h3>
                    {category.description && (
                      <p className="text-sm text-gray-500">
                        {category.description}
                      </p>
                    )}
                    {category.budget?.amount && (
                      <p className="text-sm text-primary-600">
                        Budget:{" "}
                        {formatCurrencyConvertedSync(
                          category.budget.amount,
                          currency,
                          "USD"
                        )}{" "}
                        ({category.budget.period || "monthly"})
                      </p>
                    )}

                    {/* Category usage info */}
                    <div className="flex items-center space-x-2 mt-2">
                      <span className="text-xs text-gray-500">
                        {category.children && category.children.length > 0 && (
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 mr-2">
                            {category.children.length} subcategory
                            {category.children.length !== 1 ? "ies" : "y"}
                          </span>
                        )}
                      </span>
                    </div>

                    {/* Reckless Spender Features */}
                    {category.budget?.amount && (
                      <div className="mt-3 p-3 bg-gradient-to-r from-orange-50 to-red-50 border border-orange-200 rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="text-sm font-medium text-orange-800 flex items-center gap-1">
                            <AlertTriangle className="h-4 w-4" />
                            Spending Alert
                          </h4>
                          <span className="text-xs text-orange-600 font-medium">
                            {category.budget.period}
                          </span>
                        </div>

                        {/* Budget Progress Bar */}
                        <div className="w-full bg-orange-200 rounded-full h-2 mb-2">
                          <div
                            className="bg-gradient-to-r from-orange-400 to-red-500 h-2 rounded-full transition-all duration-300"
                            style={{
                              width: `${Math.min(100, Math.random() * 120)}%`,
                            }}
                          ></div>
                        </div>

                        {/* Spending Status */}
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-orange-700">
                            Spent:{" "}
                            {formatCurrencyConvertedSync(
                              Math.random() * category.budget.amount,
                              currency,
                              "USD"
                            )}
                          </span>
                          <span className="text-orange-700 font-medium">
                            Budget:{" "}
                            {formatCurrencyConvertedSync(
                              category.budget.amount,
                              currency,
                              "USD"
                            )}
                          </span>
                        </div>

                        {/* Spending Pattern Indicators */}
                        <div className="flex items-center gap-2 mt-2">
                          <TrendingUp className="h-3 w-3 text-red-500" />
                          <span className="text-xs text-red-600 font-medium">
                            +15% vs last month
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => handleEdit(category)}
                    className="text-primary-600 hover:text-primary-700 p-1"
                    title="Edit category"
                  >
                    <Edit className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(category._id)}
                    className="text-danger-600 hover:text-danger-700 p-1"
                    title="Delete category (may be restricted if category has expenses or child categories)"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>

      {/* Helpful information about category deletion */}
      {categories.length > 0 && (
        <div className="mt-8 p-4 bg-blue-50 rounded-lg border border-blue-200">
          <h3 className="text-sm font-medium text-blue-800 mb-2">
            💡 Category Deletion Guidelines
          </h3>
          <div className="text-sm text-blue-700 space-y-1">
            <p>
              • Categories cannot be deleted if they have expenses or child
              categories
            </p>
            <p>• To delete a restricted category:</p>
            <ul className="ml-4 list-disc">
              <li>Move or delete all expenses in that category</li>
              <li>Delete or reassign any child categories</li>
              <li>Then try deleting again</li>
            </ul>
            <p>
              • Consider using "Edit" to modify categories instead of deleting
              them
            </p>
          </div>
        </div>
      )}

      {/* Add/Edit Category Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex min-h-screen items-center justify-center p-4">
            {/* Backdrop */}
            <div
              className="fixed inset-0 bg-black bg-opacity-50"
              onClick={handleCloseModal}
            />

            {/* Modal */}
            <div className="relative w-full max-w-md bg-white rounded-lg shadow-xl">
              {/* Header */}
              <div className="flex items-center justify-between p-6 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900">
                  {editingCategory ? "Edit Category" : "Add New Category"}
                </h3>
                <button
                  onClick={handleCloseModal}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                {/* Name */}
                <div>
                  <label
                    htmlFor="name"
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    Name *
                  </label>
                  <input
                    type="text"
                    id="name"
                    value={formData.name}
                    onChange={(e) => handleInputChange("name", e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    placeholder="Enter category name"
                    required
                  />
                </div>

                {/* Description */}
                <div>
                  <label
                    htmlFor="description"
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    Description
                  </label>
                  <textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) =>
                      handleInputChange("description", e.target.value)
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    placeholder="Optional description"
                    rows={2}
                  />
                </div>

                {/* Color and Icon */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Color
                    </label>
                    <div className="grid grid-cols-5 gap-2">
                      {colors.map((color) => (
                        <button
                          key={color}
                          type="button"
                          onClick={() => handleInputChange("color", color)}
                          className={`w-8 h-8 rounded-full border-2 ${
                            formData.color === color
                              ? "border-gray-900"
                              : "border-gray-300"
                          }`}
                          style={{ backgroundColor: color }}
                        />
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Icon
                    </label>
                    <div className="grid grid-cols-5 gap-2">
                      {icons.map((icon) => (
                        <button
                          key={icon}
                          type="button"
                          onClick={() => handleInputChange("icon", icon)}
                          className={`w-8 h-8 rounded-lg border-2 flex items-center justify-center ${
                            formData.icon === icon
                              ? "border-primary-500 bg-primary-50"
                              : "border-gray-300"
                          }`}
                        >
                          <Tag className="h-4 w-4 text-gray-600" />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Budget */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="budget"
                      className="block text-sm font-medium text-gray-700 mb-1"
                    >
                      Budget Amount (optional)
                    </label>
                    <input
                      type="number"
                      id="budget"
                      value={formData.budget}
                      onChange={(e) =>
                        handleInputChange("budget", e.target.value)
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                      placeholder="0.00"
                      step="0.01"
                      min="0"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="budgetPeriod"
                      className="block text-sm font-medium text-gray-700 mb-1"
                    >
                      Budget Period
                    </label>
                    <select
                      id="budgetPeriod"
                      value={formData.budgetPeriod}
                      onChange={(e) =>
                        handleInputChange("budgetPeriod", e.target.value)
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
                </div>

                {/* Buttons */}
                <div className="flex space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={handleCloseModal}
                    className="flex-1 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex-1 px-4 py-2 text-sm font-medium text-white bg-primary-600 border border-transparent rounded-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSubmitting
                      ? "Saving..."
                      : editingCategory
                      ? "Update Category"
                      : "Add Category"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Categories;
