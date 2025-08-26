const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const axios = require('axios');

// Get real-time exchange rates
router.get('/rates', auth, async (req, res) => {
  try {
    const { base = 'USD' } = req.query;
    
    // Using a free currency API (you can replace with your preferred API)
    const response = await axios.get(`https://api.exchangerate-api.com/v4/latest/${base}`);
    
    if (response.status === 200) {
      const rates = response.data.rates;
      
      // Add the base currency with rate 1
      rates[base] = 1;
      
      res.json({
        base,
        date: response.data.date,
        rates,
        timestamp: new Date().toISOString()
      });
    } else {
      throw new Error('Failed to fetch exchange rates');
    }
  } catch (error) {
    console.error('Error fetching exchange rates:', error);
    
    // Fallback to static rates if API fails
    const fallbackRates = {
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
    
    res.json({
      base: 'USD',
      date: new Date().toISOString().split('T')[0],
      rates: fallbackRates,
      timestamp: new Date().toISOString(),
      note: 'Using fallback rates due to API error'
    });
  }
});

// Convert currency
router.post('/convert', auth, async (req, res) => {
  try {
    const { amount, fromCurrency, toCurrency } = req.body;
    
    if (!amount || !fromCurrency || !toCurrency) {
      return res.status(400).json({ 
        message: 'Amount, fromCurrency, and toCurrency are required' 
      });
    }
    
    if (isNaN(amount) || amount <= 0) {
      return res.status(400).json({ 
        message: 'Amount must be a positive number' 
      });
    }
    
    // Get current exchange rates
    const ratesResponse = await axios.get(`https://api.exchangerate-api.com/v4/latest/${fromCurrency}`);
    
    if (ratesResponse.status === 200) {
      const rates = ratesResponse.data.rates;
      const rate = rates[toCurrency];
      
      if (!rate) {
        return res.status(400).json({ 
          message: `Exchange rate not available for ${toCurrency}` 
        });
      }
      
      const convertedAmount = amount * rate;
      
      res.json({
        originalAmount: amount,
        fromCurrency,
        toCurrency,
        exchangeRate: rate,
        convertedAmount,
        timestamp: new Date().toISOString()
      });
    } else {
      throw new Error('Failed to fetch exchange rates');
    }
  } catch (error) {
    console.error('Error converting currency:', error);
    
    // Fallback conversion using static rates
    const fallbackRates = {
      USD: 1,
      EUR: 0.85,
      GBP: 0.73,
      CAD: 1.25,
      AUD: 1.35,
      JPY: 110.0,
      CHF: 0.92,
      CNY: 6.45,
      INR: 74.5,
      NGN: 1526.95,
    };
    
    const fromRate = fallbackRates[req.body.fromCurrency];
    const toRate = fallbackRates[req.body.toCurrency];
    
    if (!fromRate || !toRate) {
      return res.status(400).json({ 
        message: 'Currency not supported in fallback mode' 
      });
    }
    
    const convertedAmount = (req.body.amount / fromRate) * toRate;
    
    res.json({
      originalAmount: req.body.amount,
      fromCurrency: req.body.fromCurrency,
      toCurrency: req.body.toCurrency,
      exchangeRate: toRate / fromRate,
      convertedAmount,
      timestamp: new Date().toISOString(),
      note: 'Using fallback rates due to API error'
    });
  }
});

// Get supported currencies
router.get('/supported', auth, async (req, res) => {
  try {
    const supportedCurrencies = [
      { code: 'USD', name: 'US Dollar', symbol: '$' },
      { code: 'EUR', name: 'Euro', symbol: '€' },
      { code: 'GBP', name: 'British Pound', symbol: '£' },
      { code: 'CAD', name: 'Canadian Dollar', symbol: 'C$' },
      { code: 'AUD', name: 'Australian Dollar', symbol: 'A$' },
      { code: 'JPY', name: 'Japanese Yen', symbol: '¥' },
      { code: 'CHF', name: 'Swiss Franc', symbol: 'CHF' },
      { code: 'CNY', name: 'Chinese Yuan', symbol: '¥' },
      { code: 'INR', name: 'Indian Rupee', symbol: '₹' },
      { code: 'NGN', name: 'Nigerian Naira', symbol: '₦' },
    ];
    
    res.json({
      currencies: supportedCurrencies,
      count: supportedCurrencies.length,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Error fetching supported currencies:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get currency information
router.get('/info/:currency', auth, async (req, res) => {
  try {
    const { currency } = req.params;
    
    const currencyInfo = {
      USD: { name: 'US Dollar', symbol: '$', country: 'United States' },
      EUR: { name: 'Euro', symbol: '€', country: 'European Union' },
      GBP: { name: 'British Pound', symbol: '£', country: 'United Kingdom' },
      CAD: { name: 'Canadian Dollar', symbol: 'C$', country: 'Canada' },
      AUD: { name: 'Australian Dollar', symbol: 'A$', country: 'Australia' },
      JPY: { name: 'Japanese Yen', symbol: '¥', country: 'Japan' },
      CHF: { name: 'Swiss Franc', symbol: 'CHF', country: 'Switzerland' },
      CNY: { name: 'Chinese Yuan', symbol: '¥', country: 'China' },
      INR: { name: 'Indian Rupee', symbol: '₹', country: 'India' },
      NGN: { name: 'Nigerian Naira', symbol: '₦', country: 'Nigeria' },
    };
    
    const info = currencyInfo[currency.toUpperCase()];
    
    if (!info) {
      return res.status(404).json({ 
        message: 'Currency not found' 
      });
    }
    
    res.json({
      code: currency.toUpperCase(),
      ...info,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Error fetching currency info:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
