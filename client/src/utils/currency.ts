export const currencySymbols: Record<string, string> = {
  USD: "$",
  EUR: "€",
  GBP: "£",
  CAD: "C$",
  AUD: "A$",
  JPY: "¥",
  CHF: "CHF",
  CNY: "¥",
  INR: "₹",
  NGN: "₦",
};

// Fallback exchange rates (will be updated by API)
export const exchangeRates: Record<string, number> = {
  USD: 1,
  EUR: 0.85,
  GBP: 0.73,
  CAD: 1.25,
  AUD: 1.35,
  JPY: 110.0,
  CHF: 0.92,
  CNY: 6.45,
  INR: 74.5,
  NGN: 1526.95, // Current rate: 1 USD = 1,526.95 NGN
};

// Real-time currency conversion using backend API
export const fetchRealTimeRates = async (): Promise<Record<string, number>> => {
  try {
    const token = localStorage.getItem("token");
    if (!token) {
      console.warn("No auth token found, using fallback rates");
      return exchangeRates;
    }

    const response = await fetch("/api/currency/rates", {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    if (response.ok) {
      const data = await response.json();
      return data.rates;
    }
  } catch (error) {
    console.warn(
      "Failed to fetch real-time rates, using fallback rates:",
      error
    );
  }

  // Fallback to static rates if API fails
  return exchangeRates;
};

// Function to update exchange rates
export const updateExchangeRates = async (): Promise<void> => {
  try {
    const realTimeRates = await fetchRealTimeRates();
    Object.assign(exchangeRates, realTimeRates);
  } catch (error) {
    console.error("Failed to update exchange rates:", error);
  }
};

// Convert currency using backend API
export const convertCurrencyAPI = async (
  amount: number,
  fromCurrency: string,
  toCurrency: string
): Promise<number> => {
  try {
    const token = localStorage.getItem("token");
    if (!token) {
      // Fallback to local conversion if no token
      return convertCurrency(amount, fromCurrency, toCurrency);
    }

    const response = await fetch("/api/currency/convert", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount,
        fromCurrency,
        toCurrency,
      }),
    });

    if (response.ok) {
      const data = await response.json();
      return data.convertedAmount;
    }
  } catch (error) {
    console.warn(
      "Failed to convert currency via API, using local conversion:",
      error
    );
  }

  // Fallback to local conversion
  return convertCurrency(amount, fromCurrency, toCurrency);
};

export const formatCurrency = (
  amount: number,
  currency: string = "USD"
): string => {
  const symbol = currencySymbols[currency] || "$";

  // Format based on currency
  switch (currency) {
    case "JPY":
      return `${symbol}${Math.round(amount).toLocaleString()}`;
    case "NGN":
      return `${symbol}${amount.toLocaleString("en-NG", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`;
    case "INR":
      return `${symbol}${amount.toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`;
    default:
      return `${symbol}${amount.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`;
  }
};

// New function that converts USD amounts to user's preferred currency
export const formatCurrencyConverted = async (
  amount: number,
  currency: string = "USD",
  fromCurrency: string = "USD"
): Promise<string> => {
  // If the amount is already in the target currency, just format it
  if (fromCurrency === currency) {
    return formatCurrency(amount, currency);
  }

  // Convert the amount from USD to the target currency using API
  const convertedAmount = await convertCurrencyAPI(
    amount,
    fromCurrency,
    currency
  );
  return formatCurrency(convertedAmount, currency);
};

// Synchronous version for backward compatibility
export const formatCurrencyConvertedSync = (
  amount: number,
  currency: string = "USD",
  fromCurrency: string = "USD"
): string => {
  // If the amount is already in the target currency, just format it
  if (fromCurrency === currency) {
    return formatCurrency(amount, currency);
  }

  // Convert the amount from USD to the target currency
  const convertedAmount = convertCurrency(amount, fromCurrency, currency);
  return formatCurrency(convertedAmount, currency);
};

export const getCurrencySymbol = (currency: string = "USD"): string => {
  return currencySymbols[currency] || "$";
};

// Real-time currency conversion
export const convertCurrency = (
  amount: number,
  fromCurrency: string,
  toCurrency: string
): number => {
  if (fromCurrency === toCurrency) {
    return amount;
  }

  // Convert to USD first, then to target currency
  const usdAmount = amount / exchangeRates[fromCurrency];
  const result = usdAmount * exchangeRates[toCurrency];

  return result;
};

// Calculator functions
export const calculatePercentage = (part: number, total: number): number => {
  if (total === 0) return 0;
  return (part / total) * 100;
};

export const calculatePercentageOf = (
  percentage: number,
  total: number
): number => {
  return (percentage / 100) * total;
};

export const calculateChange = (oldValue: number, newValue: number): number => {
  if (oldValue === 0) return 0;
  return ((newValue - oldValue) / oldValue) * 100;
};

export const calculateCompoundInterest = (
  principal: number,
  rate: number,
  time: number,
  compoundFrequency: number = 12
): number => {
  const r = rate / 100;
  const n = compoundFrequency;
  const t = time;
  return principal * Math.pow(1 + r / n, n * t);
};

export const calculateLoanPayment = (
  principal: number,
  rate: number,
  time: number
): number => {
  const r = rate / 100 / 12; // Monthly rate
  const n = time * 12; // Total number of payments
  if (r === 0) return principal / n;
  return (principal * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
};

export const calculateSavingsGoal = (
  targetAmount: number,
  currentSavings: number,
  monthlyContribution: number,
  annualReturn: number
): { months: number; totalContributed: number; totalInterest: number } => {
  const monthlyRate = annualReturn / 100 / 12;
  let months = 0;
  let current = currentSavings;

  while (current < targetAmount && months < 600) {
    // Max 50 years
    current = current * (1 + monthlyRate) + monthlyContribution;
    months++;
  }

  const totalContributed = currentSavings + monthlyContribution * months;
  const totalInterest = current - totalContributed;

  return { months, totalContributed, totalInterest };
};
