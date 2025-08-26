import { useState, useEffect } from "react";
import {
  Bell,
  Search,
  Plus,
  User,
  LogOut,
  Settings as SettingsIcon,
  Calculator as CalculatorIcon,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import Calculator from "./Calculator";
import { toast } from "react-hot-toast";

const Header = () => {
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showCalculator, setShowCalculator] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // Debug logging for calculator
  useEffect(() => {
    console.log("Header component - showCalculator state:", showCalculator);
  }, [showCalculator]);

  const handleCalculatorClick = () => {
    console.log("Calculator button clicked, setting showCalculator to true");
    alert("Calculator button clicked! showCalculator will be set to true");
    setShowCalculator(true);
  };

  const notifications = [
    {
      id: 1,
      message: "Budget limit reached for Food category",
      type: "warning",
      time: "2 min ago",
    },
    {
      id: 2,
      message: "New expense category added",
      type: "info",
      time: "1 hour ago",
    },
    {
      id: 3,
      message: "Monthly report is ready",
      type: "success",
      time: "3 hours ago",
    },
  ];

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "warning":
        return <div className="w-2 h-2 bg-warning-500 rounded-full" />;
      case "success":
        return <div className="w-2 h-2 bg-success-500 rounded-full" />;
      case "info":
        return <div className="w-2 h-2 bg-primary-500 rounded-full" />;
      default:
        return <div className="w-2 h-2 bg-gray-500 rounded-full" />;
    }
  };

  return (
    <div className="flex items-center gap-x-4 lg:gap-x-6">
      {/* Search */}
      <div className="relative hidden sm:block">
        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
          <Search className="h-4 w-4 text-gray-400" />
        </div>
        <input
          type="text"
          placeholder="Search expenses..."
          className="block w-full rounded-md border-0 py-1.5 pl-10 pr-3 text-gray-900 ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-primary-600 sm:text-sm sm:leading-6"
        />
      </div>

      {/* Quick Add Button */}
      <button
        onClick={() => (window.location.href = "/expenses")}
        className="btn-primary flex items-center gap-2"
      >
        <Plus className="h-4 w-4" />
        <span className="hidden sm:inline">Add Expense</span>
      </button>

      {/* Calculator Button */}
      <button
        onClick={handleCalculatorClick}
        className="btn-secondary flex items-center gap-2 border-2 border-blue-500 bg-blue-100 hover:bg-blue-200 text-blue-800"
        style={{
          border: "2px solid #3B82F6",
          backgroundColor: "#DBEAFE",
          color: "#1E40AF",
          padding: "8px 16px",
          borderRadius: "8px",
          fontWeight: "500",
        }}
        title="Financial Calculator"
      >
        <CalculatorIcon className="h-4 w-4" />
        <span className="hidden sm:inline">Calculator</span>
      </button>

      {/* Notifications */}
      <div className="relative">
        <button
          onClick={() => setShowNotifications(!showNotifications)}
          className="relative p-2 text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 rounded-lg"
        >
          <Bell className="h-5 w-5" />
          <span className="absolute -top-1 -right-1 h-3 w-3 bg-danger-500 rounded-full"></span>
        </button>

        <AnimatePresence>
          {showNotifications && (
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className="absolute right-0 z-50 mt-2 w-80 origin-top-right rounded-lg bg-white shadow-large ring-1 ring-black ring-opacity-5 focus:outline-none"
            >
              <div className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-medium text-gray-900">
                    Notifications
                  </h3>
                  <button
                    onClick={() => {
                      toast.success("All notifications marked as read!");
                      setShowNotifications(false);
                    }}
                    className="text-xs text-primary-600 hover:text-primary-500"
                  >
                    Mark all as read
                  </button>
                </div>
                <div className="space-y-3 max-h-64 overflow-y-auto">
                  {notifications.map((notification) => (
                    <div
                      key={notification.id}
                      className="flex items-start space-x-3 p-2 rounded-lg hover:bg-gray-50"
                    >
                      {getNotificationIcon(notification.type)}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-gray-900">
                          {notification.message}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          {notification.time}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Profile Menu */}
      <div className="relative">
        <button
          onClick={() => setShowProfileMenu(!showProfileMenu)}
          className="flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
        >
          <div className="h-8 w-8 rounded-full bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center">
            <User className="h-4 w-4 text-white" />
          </div>
          <div className="hidden sm:block text-left">
            <p className="text-sm font-medium text-gray-900">
              {user ? `${user.firstName} ${user.lastName}` : "Loading..."}
            </p>
            <p className="text-xs text-gray-500">FinWise Pro User</p>
          </div>
        </button>

        <AnimatePresence>
          {showProfileMenu && (
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className="absolute right-0 z-50 mt-2 w-48 origin-top-right rounded-lg bg-white shadow-large ring-1 ring-black ring-opacity-5 focus:outline-none"
            >
              <div className="py-1">
                <button
                  onClick={() => {
                    navigate("/settings");
                    setShowProfileMenu(false);
                  }}
                  className="flex w-full items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                >
                  <User className="mr-3 h-4 w-4" />
                  Profile
                </button>
                <button
                  onClick={() => {
                    navigate("/settings");
                    setShowProfileMenu(false);
                  }}
                  className="flex w-full items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                >
                  <SettingsIcon className="mr-3 h-4 w-4" />
                  Settings
                </button>
                <hr className="my-1" />
                <button
                  className="flex w-full items-center px-4 py-2 text-sm text-danger-600 hover:bg-gray-100"
                  onClick={() => {
                    logout();
                    navigate("/login");
                    setShowProfileMenu(false);
                  }}
                >
                  <LogOut className="mr-3 h-4 w-4" />
                  Sign out
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Calculator Modal */}
      <Calculator
        isOpen={showCalculator}
        onClose={() => setShowCalculator(false)}
      />
    </div>
  );
};

export default Header;
