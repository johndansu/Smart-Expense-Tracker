import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Plus, Search, Filter, Download, Edit, Trash2 } from "lucide-react";
import { expensesAPI, categoriesAPI } from "../services/api";
import toast from "react-hot-toast";
import AddExpenseModal from "../components/AddExpenseModal";
import { useCurrency } from "../hooks/useCurrency";
import { formatCurrency, formatCurrencyConvertedSync } from "../utils/currency";

interface Expense {
  _id: string;
  title: string;
  description?: string;
  amount: number;
  category: {
    _id: string;
    name: string;
    color?: string;
    icon?: string;
  };
  date: string;
  paymentMethod: string;
  status: string;
  receipt?: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

const Expenses = () => {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState<
    Array<{ _id: string; name: string }>
  >([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const { currency } = useCurrency();

  useEffect(() => {
    fetchExpenses();
    fetchCategories();
  }, []);

  const fetchExpenses = async () => {
    try {
      setLoading(true);
      const response = await expensesAPI.getAll();
      console.log("Expenses API response:", response.data);
      // The API returns { expenses: [...], totalPages: ..., currentPage: ..., total: ... }
      setExpenses(response.data.expenses || []);
    } catch (error: any) {
      toast.error("Failed to fetch expenses");
      console.error("Error fetching expenses:", error);
      // Set empty array on error to avoid undefined issues
      setExpenses([]);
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
      setCategories([]);
    }
  };

  const handleEditExpense = (expense: Expense) => {
    setEditingExpense(expense);
    setIsAddModalOpen(true);
  };

  const handleDeleteExpense = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this expense?")) {
      try {
        await expensesAPI.delete(id);
        toast.success("Expense deleted successfully");
        fetchExpenses(); // Refresh the list
      } catch (error: any) {
        toast.error("Failed to delete expense");
        console.error("Error deleting expense:", error);
      }
    }
  };

  const handleCloseModal = () => {
    setIsAddModalOpen(false);
    setEditingExpense(null);
  };

  const filteredExpenses = expenses.filter((expense) => {
    const matchesSearch = expense.title
      ? expense.title.toLowerCase().includes(searchTerm.toLowerCase())
      : true;
    const matchesCategory =
      selectedCategory === "all" ||
      (expense.category && expense.category.name === selectedCategory);
    return matchesSearch && matchesCategory;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading expenses...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Expenses</h1>
          <p className="text-gray-600">Track and manage your expenses</p>
        </div>
        <button
          onClick={() => setIsAddModalOpen(true)}
          className="btn-primary flex items-center gap-2 mt-4 sm:mt-0"
        >
          <Plus className="h-4 w-4" />
          Add Expense
        </button>
      </div>

      {/* Filters and Search */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
            <Search className="h-4 w-4 text-gray-400" />
          </div>
          <input
            type="text"
            placeholder="Search expenses..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input-field pl-10"
          />
        </div>
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="input-field w-auto"
        >
          <option value="all">All Categories</option>
          {categories.map((category) => (
            <option key={category._id} value={category.name}>
              {category.name}
            </option>
          ))}
        </select>
        <button
          onClick={() => {
            toast.success(
              "Advanced filters coming soon! For now, use the category dropdown above."
            );
          }}
          className="btn-secondary flex items-center gap-2"
        >
          <Filter className="h-4 w-4" />
          More Filters
        </button>
        <button
          onClick={() => {
            // Create CSV export
            const csvContent = [
              ["Date", "Category", "Description", "Amount", "Status"],
              ...filteredExpenses.map((expense) => [
                new Date(expense.date).toLocaleDateString(),
                expense.category?.name || "Unknown",
                expense.description || "",
                expense.amount || 0,
                expense.status || "pending",
              ]),
            ]
              .map((row) => row.join(","))
              .join("\n");

            const blob = new Blob([csvContent], { type: "text/csv" });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = `expenses-${
              new Date().toISOString().split("T")[0]
            }.csv`;
            a.click();
            window.URL.revokeObjectURL(url);
            toast.success("Expenses exported successfully!");
          }}
          className="btn-secondary flex items-center gap-2"
        >
          <Download className="h-4 w-4" />
          Export
        </button>
      </div>

      {/* Expenses List */}
      <div className="card">
        <div className="space-y-4">
          {filteredExpenses.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <div className="flex flex-col items-center">
                <Plus className="h-12 w-12 text-gray-300 mb-4" />
                <p className="text-lg font-medium">No expenses found</p>
                <p className="text-sm">Start by adding your first expense</p>
              </div>
            </div>
          ) : (
            filteredExpenses.map((expense) => (
              <motion.div
                key={expense._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors duration-200"
              >
                <div className="flex items-center space-x-4">
                  <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
                    <span className="text-primary-600 font-semibold">
                      {expense.category && expense.category.name
                        ? expense.category.name.charAt(0).toUpperCase()
                        : "?"}
                    </span>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">
                      {expense.title || "No title"}
                    </p>
                    <p className="text-sm text-gray-500">
                      {expense.category && expense.category.name
                        ? expense.category.name
                        : "Uncategorized"}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-gray-900">
                    {formatCurrencyConvertedSync(
                      expense.amount || 0,
                      currency,
                      "USD"
                    )}
                  </p>
                  <p className="text-sm text-gray-500">
                    {new Date(expense.date).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex items-center space-x-2">
                  <span
                    className={`badge ${
                      expense.status === "completed"
                        ? "badge-success"
                        : "badge-warning"
                    }`}
                  >
                    {expense.status || "pending"}
                  </span>
                  <button
                    className="text-primary-600 hover:text-primary-700"
                    onClick={() => handleEditExpense(expense)}
                  >
                    <Edit className="h-4 w-4" />
                  </button>
                  <button
                    className="text-danger-600 hover:text-danger-700"
                    onClick={() => handleDeleteExpense(expense._id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </motion.div>
            ))
          )}
        </div>
      </div>

      {/* Add/Edit Expense Modal */}
      <AddExpenseModal
        isOpen={isAddModalOpen}
        onClose={handleCloseModal}
        onExpenseAdded={fetchExpenses}
        editingExpense={editingExpense}
      />
    </div>
  );
};

export default Expenses;
