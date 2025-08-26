import { useAuth } from "../contexts/AuthContext";
import { exchangeRates, convertCurrency } from "../utils/currency";

export const useCurrency = () => {
  const { user } = useAuth();

  // Default to USD if no user or currency preference
  const currency = user?.currency || "USD";

  // Get exchange rate to USD for real-time conversion
  const getExchangeRate = (targetCurrency: string = "USD") => {
    if (currency === targetCurrency) return 1;
    return exchangeRates[targetCurrency] / exchangeRates[currency];
  };

  // Convert amount from user's currency to target currency
  const convert = (amount: number, targetCurrency: string = "USD") => {
    return convertCurrency(amount, currency, targetCurrency);
  };

  // Get all available currencies
  const getAvailableCurrencies = () => {
    return Object.keys(exchangeRates);
  };

  return {
    currency,
    isNGN: currency === "NGN",
    isUSD: currency === "USD",
    isEUR: currency === "EUR",
    isGBP: currency === "GBP",
    getExchangeRate,
    convert,
    getAvailableCurrencies,
  };
};
