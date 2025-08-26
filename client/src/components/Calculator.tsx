import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { useCurrency } from "../hooks/useCurrency";
import { convertCurrency } from "../utils/currency";

interface CalculatorProps {
  isOpen: boolean;
  onClose: () => void;
}

type CalculatorMode = "basic" | "currency" | "financial" | "savings";

const Calculator = ({ isOpen, onClose }: CalculatorProps) => {
  const { currency } = useCurrency();
  const [calculatorMode, setCalculatorMode] = useState<CalculatorMode>("basic");
  const [display, setDisplay] = useState("0");
  const [previousValue, setPreviousValue] = useState<number | null>(null);
  const [operation, setOperation] = useState<string | null>(null);
  const [waitingForOperand, setWaitingForOperand] = useState(false);

  // Currency converter state
  const [fromCurrency, setFromCurrency] = useState("USD");
  const [toCurrency, setToCurrency] = useState(currency);
  const [amount, setAmount] = useState("");
  const [convertedAmount, setConvertedAmount] = useState<number | null>(null);

  // Financial calculator state
  const [principal, setPrincipal] = useState("");
  const [rate, setRate] = useState("");
  const [time, setTime] = useState("");
  const [result, setResult] = useState<number | null>(null);

  // Savings calculator state
  const [monthlyDeposit, setMonthlyDeposit] = useState("");
  const [initialAmount, setInitialAmount] = useState("");
  const [annualRate, setAnnualRate] = useState("");
  const [years, setYears] = useState("");
  const [savingsResult, setSavingsResult] = useState<number | null>(null);

  useEffect(() => {
    if (isOpen) {
      setCalculatorMode("basic");
      setDisplay("0");
      setPreviousValue(null);
      setOperation(null);
      setWaitingForOperand(false);
    }
  }, [isOpen]);

  // Basic calculator functions
  const inputDigit = (digit: string) => {
    if (waitingForOperand) {
      setDisplay(digit);
      setWaitingForOperand(false);
    } else {
      setDisplay(display === "0" ? digit : display + digit);
    }
  };

  const inputDecimal = () => {
    if (waitingForOperand) {
      setDisplay("0.");
      setWaitingForOperand(false);
    } else if (display.indexOf(".") === -1) {
      setDisplay(display + ".");
    }
  };

  const clearDisplay = () => {
    setDisplay("0");
    setPreviousValue(null);
    setOperation(null);
    setWaitingForOperand(false);
  };

  const performOperation = (nextOperation: string) => {
    const inputValue = parseFloat(display);

    if (previousValue === null) {
      setPreviousValue(inputValue);
    } else if (operation) {
      const currentValue = previousValue || 0;
      const newValue = calculate(currentValue, inputValue, operation);
      setDisplay(String(newValue));
      setPreviousValue(newValue);
    }

    setWaitingForOperand(true);
    setOperation(nextOperation);
  };

  const calculate = (
    firstValue: number,
    secondValue: number,
    operation: string
  ): number => {
    switch (operation) {
      case "+":
        return firstValue + secondValue;
      case "-":
        return firstValue - secondValue;
      case "×":
        return firstValue * secondValue;
      case "÷":
        return firstValue / secondValue;
      default:
        return secondValue;
    }
  };

  const handleEquals = () => {
    if (!previousValue || !operation) return;

    const inputValue = parseFloat(display);
    const newValue = calculate(previousValue, inputValue, operation);
    setDisplay(String(newValue));
    setPreviousValue(null);
    setOperation(null);
    setWaitingForOperand(false);
  };

  // Currency converter functions
  const handleCurrencyConversion = async () => {
    if (!amount || parseFloat(amount) <= 0) return;

    try {
      const converted = await convertCurrency(
        parseFloat(amount),
        fromCurrency,
        toCurrency
      );
      setConvertedAmount(converted);
    } catch (error) {
      console.error("Currency conversion error:", error);
      setConvertedAmount(null);
    }
  };

  // Financial calculator functions
  const calculateCompoundInterest = () => {
    if (!principal || !rate || !time) return;

    const p = parseFloat(principal);
    const r = parseFloat(rate) / 100;
    const t = parseFloat(time);

    const amount = p * Math.pow(1 + r, t);
    setResult(amount);
  };

  // Savings calculator functions
  const calculateSavings = () => {
    if (!monthlyDeposit || !annualRate || !years) return;

    const pmt = parseFloat(monthlyDeposit);
    const r = parseFloat(annualRate) / 100 / 12;
    const n = parseFloat(years) * 12;
    const initial = parseFloat(initialAmount) || 0;

    let futureValue = initial;
    for (let i = 0; i < n; i++) {
      futureValue = (futureValue + pmt) * (1 + r);
    }

    setSavingsResult(futureValue);
  };

  const renderBasicCalculator = () => (
    <div className="space-y-4">
      <div className="bg-gray-100 p-4 rounded-lg text-right text-2xl font-mono">
        {display}
      </div>
      <div className="grid grid-cols-4 gap-2">
        {[
          "7",
          "8",
          "9",
          "÷",
          "4",
          "5",
          "6",
          "×",
          "1",
          "2",
          "3",
          "-",
          "0",
          ".",
          "=",
          "+",
        ].map((btn) => (
          <button
            key={btn}
            onClick={() => {
              if (btn === "=") handleEquals();
              else if (btn === ".") inputDecimal();
              else if (["+", "-", "×", "÷"].includes(btn))
                performOperation(btn);
              else inputDigit(btn);
            }}
            className="p-3 text-lg font-medium bg-gray-200 hover:bg-gray-300 rounded-lg transition-colors"
          >
            {btn}
          </button>
        ))}
      </div>
      <button
        onClick={clearDisplay}
        className="w-full p-3 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
      >
        Clear
      </button>
    </div>
  );

  const renderCurrencyConverter = () => (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Amount
          </label>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
            placeholder="0.00"
            step="0.01"
            min="0"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            From
          </label>
          <select
            value={fromCurrency}
            onChange={(e) => setFromCurrency(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            <option value="USD">USD</option>
            <option value="EUR">EUR</option>
            <option value="GBP">GBP</option>
            <option value="NGN">NGN</option>
            <option value="JPY">JPY</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          To
        </label>
        <select
          value={toCurrency}
          onChange={(e) => setToCurrency(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
        >
          <option value="USD">USD</option>
          <option value="EUR">EUR</option>
          <option value="GBP">GBP</option>
          <option value="NGN">NGN</option>
          <option value="JPY">JPY</option>
        </select>
      </div>

      <button
        onClick={handleCurrencyConversion}
        className="w-full p-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
      >
        Convert
      </button>

      {convertedAmount !== null && (
        <div className="bg-green-50 p-4 rounded-lg border border-green-200">
          <p className="text-sm text-green-600">Converted Amount</p>
          <p className="text-2xl font-bold text-green-700">
            {convertedAmount.toFixed(2)} {toCurrency}
          </p>
        </div>
      )}
    </div>
  );

  const renderFinancialCalculator = () => (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Principal Amount
        </label>
        <input
          type="number"
          value={principal}
          onChange={(e) => setPrincipal(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
          placeholder="0.00"
          step="0.01"
          min="0"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Annual Interest Rate (%)
        </label>
        <input
          type="number"
          value={rate}
          onChange={(e) => setRate(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
          placeholder="0.00"
          step="0.01"
          min="0"
          max="100"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Time (Years)
        </label>
        <input
          type="number"
          value={time}
          onChange={(e) => setTime(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
          placeholder="0"
          step="0.1"
          min="0"
        />
      </div>

      <button
        onClick={calculateCompoundInterest}
        className="w-full p-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
      >
        Calculate
      </button>

      {result !== null && (
        <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
          <p className="text-sm text-blue-600">Future Value</p>
          <p className="text-2xl font-bold text-blue-700">
            ${result.toFixed(2)}
          </p>
        </div>
      )}
    </div>
  );

  const renderSavingsCalculator = () => (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Monthly Deposit
        </label>
        <input
          type="number"
          value={monthlyDeposit}
          onChange={(e) => setMonthlyDeposit(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
          placeholder="0.00"
          step="0.01"
          min="0"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Initial Amount
        </label>
        <input
          type="number"
          value={initialAmount}
          onChange={(e) => setInitialAmount(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
          placeholder="0.00"
          step="0.01"
          min="0"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Annual Interest Rate (%)
        </label>
        <input
          type="number"
          value={annualRate}
          onChange={(e) => setAnnualRate(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
          placeholder="0.00"
          step="0.01"
          min="0"
          max="100"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Years
        </label>
        <input
          type="number"
          value={years}
          onChange={(e) => setYears(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
          placeholder="0"
          step="0.1"
          min="0"
        />
      </div>

      <button
        onClick={calculateSavings}
        className="w-full p-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
      >
        Calculate
      </button>

      {savingsResult !== null && (
        <div className="bg-green-50 p-4 rounded-lg border border-green-200">
          <p className="text-sm text-green-600">Future Value</p>
          <p className="text-2xl font-bold text-green-700">
            ${savingsResult.toFixed(2)}
          </p>
        </div>
      )}
    </div>
  );

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-md mx-4 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900">
                Financial Calculator
              </h2>
              <button
                onClick={onClose}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            {/* Calculator Mode Tabs */}
            <div className="flex space-x-1 mb-6 bg-gray-100 p-1 rounded-lg">
              {["Basic", "Currency", "Financial", "Savings"].map((mode) => (
                <button
                  key={mode}
                  onClick={() =>
                    setCalculatorMode(mode.toLowerCase() as CalculatorMode)
                  }
                  className={`flex-1 py-2 px-3 text-sm font-medium rounded-md transition-colors ${
                    calculatorMode === mode.toLowerCase()
                      ? "bg-white text-primary-600 shadow-sm"
                      : "text-gray-600 hover:text-gray-900"
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>

            {/* Calculator Content */}
            {calculatorMode === "basic" && renderBasicCalculator()}
            {calculatorMode === "currency" && renderCurrencyConverter()}
            {calculatorMode === "financial" && renderFinancialCalculator()}
            {calculatorMode === "savings" && renderSavingsCalculator()}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default Calculator;
