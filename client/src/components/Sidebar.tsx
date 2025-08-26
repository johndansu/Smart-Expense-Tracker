import { useState, useEffect } from "react";
import {
  Home,
  Receipt,
  Tag,
  PieChart,
  BarChart3,
  Settings,
  TrendingUp,
  DollarSign,
  AlertTriangle,
  Target,
  CreditCard,
  PiggyBank,
  Shield,
  Zap,
} from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { toast } from "react-hot-toast";

interface NavigationItem {
  name: string;
  href: string;
  icon: string;
}

interface SidebarProps {
  navigation: NavigationItem[];
  currentPath: string;
  onNavigate: (path: string) => void;
}

const Sidebar = ({ navigation, currentPath, onNavigate }: SidebarProps) => {
  const { logout } = useAuth();
  const [currentTipIndex, setCurrentTipIndex] = useState(0);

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

  // Rotate tips every 8 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTipIndex((prevIndex) => (prevIndex + 1) % smartTips.length);
    }, 8000);

    return () => clearInterval(interval);
  }, []);

  const getIcon = (iconName: string) => {
    const iconMap: { [key: string]: React.ReactNode } = {
      Home: <Home className="h-5 w-5" />,
      Receipt: <Receipt className="h-5 w-5" />,
      Tag: <Tag className="h-5 w-5" />,
      PieChart: <PieChart className="h-5 w-5" />,
      BarChart3: <BarChart3 className="h-5 w-5" />,
      Settings: <Settings className="h-5 w-5" />,
      AlertTriangle: <AlertTriangle className="h-5 w-5" />,
      Target: <Target className="h-5 w-5" />,
      CreditCard: <CreditCard className="h-5 w-5" />,
      PiggyBank: <PiggyBank className="h-5 w-5" />,
      Shield: <Shield className="h-5 w-5" />,
      Zap: <Zap className="h-5 w-5" />,
    };
    return iconMap[iconName] || <Home className="h-5 w-5" />;
  };

  const handleLogout = () => {
    logout();
    onNavigate("/login");
  };

  return (
    <div className="flex grow flex-col gap-y-5 overflow-y-auto bg-white px-6 pb-4 shadow-xl">
      {/* Logo */}
      <div className="flex h-16 shrink-0 items-center">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary-500 to-primary-600">
          <DollarSign className="h-6 w-6 text-white" />
        </div>
        <div className="ml-3">
          <h1 className="text-xl font-bold text-gray-900">FinWise Pro</h1>
          <p className="text-xs text-gray-500">Financial Intelligence</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex flex-1 flex-col">
        <ul role="list" className="flex flex-1 flex-col gap-y-7">
          <li>
            <ul role="list" className="-mx-2 space-y-1">
              {navigation.map((item) => {
                const isActive = currentPath === item.href;
                return (
                  <li key={item.name}>
                    <button
                      onClick={() => onNavigate(item.href)}
                      className={`
                        group flex gap-x-3 rounded-md p-2 text-sm leading-6 font-medium w-full text-left transition-colors duration-200
                        ${
                          isActive
                            ? "bg-primary-50 text-primary-700 border-r-2 border-primary-600"
                            : "text-gray-700 hover:text-primary-600 hover:bg-primary-50"
                        }
                      `}
                    >
                      <span
                        className={`
                        flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-sm font-medium transition-colors duration-200
                        ${
                          isActive
                            ? "bg-primary-600 text-white"
                            : "text-gray-400 group-hover:text-primary-600 group-hover:bg-primary-100"
                        }
                      `}
                      >
                        {getIcon(item.icon)}
                      </span>
                      {item.name}
                    </button>
                  </li>
                );
              })}
            </ul>
          </li>

          {/* Quick Stats */}
          <li className="mt-auto">
            <div className="rounded-lg bg-gradient-to-br from-primary-50 to-primary-100 p-4">
              <div className="flex items-center space-x-2 mb-2">
                <TrendingUp className="h-4 w-4 text-primary-600" />
                <span className="text-sm font-medium text-primary-700">
                  Quick Stats
                </span>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-gray-600">This Month</span>
                  <span className="font-medium text-gray-900">$2,450</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-gray-600">Budget Left</span>
                  <span className="font-medium text-success-600">$550</span>
                </div>
              </div>

              {/* Reckless Spender Alert */}
              <div className="mt-3 rounded-lg bg-gradient-to-r from-red-50 to-orange-50 p-4 border border-red-200">
                <div className="flex items-center space-x-2 mb-2">
                  <AlertTriangle className="h-4 w-4 text-red-600" />
                  <span className="text-sm font-medium text-red-700">
                    ⚠️ Spending Alert
                  </span>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-red-600">Overspending</span>
                    <span className="font-medium text-red-700">
                      3 categories
                    </span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-red-600">Risk Level</span>
                    <span className="font-medium text-red-700">HIGH</span>
                  </div>
                  <button
                    onClick={() => onNavigate("/reports")}
                    className="w-full mt-2 px-3 py-1 bg-red-600 text-white text-xs rounded hover:bg-red-700 transition-colors"
                  >
                    Review Now
                  </button>
                </div>
              </div>

              {/* Smart Tips */}
              <div className="mt-3 rounded-lg bg-gradient-to-r from-blue-50 to-indigo-50 p-4 border border-blue-200">
                <div className="flex items-center space-x-2 mb-2">
                  <Zap className="h-4 w-4 text-blue-600" />
                  <span className="text-sm font-medium text-blue-700">
                    💡 Smart Tip
                  </span>
                </div>
                <p className="text-xs text-blue-700 mb-2">
                  {smartTips[currentTipIndex]}
                </p>
                <button
                  onClick={() => {
                    toast.success(
                      "💡 More Smart Tips:\n• Use cash for discretionary spending\n• Set up automatic savings transfers\n• Track every expense for 30 days\n• Use the 50/30/20 budget rule"
                    );
                  }}
                  className="w-full px-3 py-1 bg-blue-600 text-white text-xs rounded hover:bg-blue-700 transition-colors"
                >
                  More Tips
                </button>
              </div>
            </div>
          </li>
        </ul>
      </nav>
    </div>
  );
};

export default Sidebar;
