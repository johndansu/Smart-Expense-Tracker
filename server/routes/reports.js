const express = require('express');
const auth = require('../middleware/auth');
const Expense = require('../models/Expense');
const Category = require('../models/Category');
const User = require('../models/User');

const router = express.Router();

// @route   GET /api/reports/dashboard
// @desc    Get dashboard overview data
// @access  Private
router.get('/dashboard', auth, async (req, res) => {
  try {
    const { timeRange = 'month' } = req.query;
    
    // Get user's currency preference
    const user = await User.findById(req.user.id).select('currency');
    
    // Calculate date range based on timeRange
    const endDate = new Date();
    const startDate = new Date();
    
    switch (timeRange) {
      case 'week':
        startDate.setDate(startDate.getDate() - 7);
        break;
      case 'month':
        startDate.setMonth(startDate.getMonth() - 1);
        break;
      case 'quarter':
        startDate.setMonth(startDate.getMonth() - 3);
        break;
      case 'year':
        startDate.setFullYear(startDate.getFullYear() - 1);
        break;
      default:
        startDate.setMonth(startDate.getMonth() - 1);
    }

    const query = { 
      user: req.user.id,
      date: { $gte: startDate, $lte: endDate }
    };

    const [expenses, categories] = await Promise.all([
      Expense.find(query).populate('category', 'name color icon'),
      Category.find({ user: req.user.id, isActive: true })
    ]);

    // Calculate overview metrics
    const totalExpenses = expenses.reduce((sum, expense) => sum + expense.amount, 0);
    const totalCount = expenses.length;
    const avgDaily = totalCount > 0 ? totalExpenses / Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24)) : 0;
    
    // Get previous period for comparison
    const prevStartDate = new Date(startDate);
    const prevEndDate = new Date(startDate);
    const periodLength = endDate.getTime() - startDate.getTime();
    prevStartDate.setTime(prevStartDate.getTime() - periodLength);
    prevEndDate.setTime(prevEndDate.getTime() - periodLength);
    
    const prevExpenses = await Expense.find({
      user: req.user.id,
      date: { $gte: prevStartDate, $lt: prevEndDate }
    });
    const prevTotal = prevExpenses.reduce((sum, expense) => sum + expense.amount, 0);
    
    const changePercent = prevTotal > 0 ? ((totalExpenses - prevTotal) / prevTotal) * 100 : 0;
    const changeType = changePercent >= 0 ? 'increase' : 'decrease';

    // Calculate budget status
    const budgetCategories = categories.filter(cat => cat.budget && cat.budget.amount);
    const totalBudget = budgetCategories.reduce((sum, cat) => sum + cat.budget.amount, 0);
    const budgetRemaining = totalBudget - totalExpenses;
    const budgetUsage = totalBudget > 0 ? (totalExpenses / totalBudget) * 100 : 0;

    // Category breakdown for pie chart
    const categoryBreakdown = categories.map(category => {
      const categoryExpenses = expenses.filter(expense => 
        expense.category._id.toString() === category._id.toString()
      );
      const spent = categoryExpenses.reduce((sum, expense) => sum + expense.amount, 0);
      
      return {
        name: category.name,
        value: spent,
        color: category.color,
        icon: category.icon
      };
    }).filter(cat => cat.value > 0)
      .sort((a, b) => b.value - a.value);

    // Monthly trend data
    const monthlyData = [];
    const currentDate = new Date(startDate);
    
    while (currentDate <= endDate) {
      const monthStart = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
      const monthEnd = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
      
      const monthExpenses = expenses.filter(expense => 
        expense.date >= monthStart && expense.date <= monthEnd
      );
      
      const monthTotal = monthExpenses.reduce((sum, expense) => sum + expense.amount, 0);
      
      monthlyData.push({
        name: monthStart.toLocaleDateString('en-US', { month: 'short' }),
        expenses: monthTotal,
        budget: totalBudget
      });
      
      currentDate.setMonth(currentDate.getMonth() + 1);
    }

    // Recent expenses
    const recentExpenses = expenses
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 5)
      .map(expense => ({
        id: expense._id,
        description: expense.title,
        amount: expense.amount,
        category: expense.category.name,
        date: expense.date,
        status: expense.status
      }));

    res.json({
      currency: user.currency || 'USD',
      overview: {
        totalExpenses: {
          amount: totalExpenses,
          change: Math.abs(changePercent).toFixed(1) + '%',
          changeType,
          period: timeRange
        },
        monthlyBudget: {
          amount: totalBudget,
          remaining: budgetRemaining,
          usage: budgetUsage,
          change: budgetRemaining < 0 ? 'Exceeded' : 'On Track'
        },
        savings: {
          amount: budgetRemaining > 0 ? budgetRemaining : 0,
          change: budgetRemaining > 0 ? '+100%' : '-100%',
          changeType: budgetRemaining > 0 ? 'increase' : 'decrease'
        },
        avgDaily: {
          amount: avgDaily,
          change: changePercent > 0 ? '+' + changePercent.toFixed(1) + '%' : changePercent.toFixed(1) + '%',
          changeType
        }
      },
      charts: {
        monthlyTrend: monthlyData,
        categoryBreakdown: categoryBreakdown
      },
      recentExpenses,
      timeRange
    });

  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({ error: 'Server error while fetching dashboard data' });
  }
});

// @route   GET /api/reports/summary
// @desc    Get spending summary
// @access  Private
router.get('/summary', auth, async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    // Get user's currency preference
    const user = await User.findById(req.user.id).select('currency');
    
    const query = { user: req.user.id };
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    const [expenses, categories] = await Promise.all([
      Expense.find(query),
      Category.find({ user: req.user.id, isActive: true })
    ]);

    const totalSpent = expenses.reduce((sum, expense) => sum + expense.amount, 0);
    const totalExpenses = expenses.length;
    const avgExpense = totalExpenses > 0 ? totalSpent / totalExpenses : 0;

    const categoryBreakdown = categories.map(category => {
      const categoryExpenses = expenses.filter(expense => 
        expense.category.toString() === category._id.toString()
      );
      const spent = categoryExpenses.reduce((sum, expense) => sum + expense.amount, 0);
      const count = categoryExpenses.length;
      
      return {
        id: category._id,
        name: category.name,
        color: category.color,
        icon: category.icon,
        spent,
        count,
        percentage: totalSpent > 0 ? (spent / totalSpent) * 100 : 0
      };
    }).filter(cat => cat.spent > 0)
      .sort((a, b) => b.spent - a.spent);

    res.json({
      currency: user.currency || 'USD',
      summary: {
        totalSpent,
        totalExpenses,
        avgExpense,
        period: { startDate, endDate }
      },
      categoryBreakdown
    });

  } catch (error) {
    console.error('Get summary error:', error);
    res.status(500).json({ error: 'Server error while fetching summary' });
  }
});

// @route   GET /api/reports/trends
// @desc    Get spending trends
// @access  Private
router.get('/trends', auth, async (req, res) => {
  try {
    const { period = 'monthly', months = 6 } = req.query;
    
    // Get user's currency preference
    const user = await User.findById(req.user.id).select('currency');
    
    const endDate = new Date();
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - parseInt(months));

    const expenses = await Expense.find({
      user: req.user.id,
      date: { $gte: startDate, $lte: endDate }
    }).sort('date');

    const trends = [];
    const currentDate = new Date(startDate);

    while (currentDate <= endDate) {
      const periodStart = new Date(currentDate);
      const periodEnd = new Date(currentDate);
      
      switch (period) {
        case 'daily':
          periodEnd.setDate(periodEnd.getDate() + 1);
          break;
        case 'weekly':
          periodEnd.setDate(periodEnd.getDate() + 7);
          break;
        case 'monthly':
          periodEnd.setMonth(periodEnd.getMonth() + 1);
          break;
        case 'quarterly':
          periodEnd.setMonth(periodEnd.getMonth() + 3);
          break;
        case 'yearly':
          periodEnd.setFullYear(periodEnd.getFullYear() + 1);
          break;
      }

      const periodExpenses = expenses.filter(expense => 
        expense.date >= periodStart && expense.date < periodEnd
      );

      const total = periodExpenses.reduce((sum, expense) => sum + expense.amount, 0);
      const count = periodExpenses.length;

      trends.push({
        period: currentDate.toISOString().split('T')[0],
        total,
        count,
        avg: count > 0 ? total / count : 0
      });

      currentDate.setTime(periodEnd.getTime());
    }

    res.json({ 
      currency: user.currency || 'USD',
      trends, 
      period, 
      months: parseInt(months) 
    });

  } catch (error) {
    console.error('Get trends error:', error);
    res.status(500).json({ error: 'Server error while fetching trends' });
  }
});

// @route   GET /api/reports/categories
// @desc    Get category breakdown
// @access  Private
router.get('/categories', auth, async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    // Get user's currency preference
    const user = await User.findById(req.user.id).select('currency');
    
    const query = { user: req.user.id };
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    const expenses = await Expense.find(query).populate('category', 'name color icon');
    const categories = await Category.find({ user: req.user.id, isActive: true });

    const categoryData = categories.map(category => {
      const categoryExpenses = expenses.filter(expense => 
        expense.category && expense.category._id.toString() === category._id.toString()
      );
      
      const spent = categoryExpenses.reduce((sum, expense) => sum + expense.amount, 0);
      const count = categoryExpenses.length;
      
      return {
        id: category._id,
        name: category.name,
        color: category.color,
        icon: category.icon,
        spent,
        count,
        budget: category.budget?.amount || 0,
        remaining: (category.budget?.amount || 0) - spent,
        overBudget: spent > (category.budget?.amount || 0)
      };
    }).filter(cat => cat.spent > 0)
      .sort((a, b) => b.spent - a.spent);

    res.json({ 
      currency: user.currency || 'USD',
      categories: categoryData 
    });

  } catch (error) {
    console.error('Get categories report error:', error);
    res.status(500).json({ error: 'Server error while fetching categories report' });
  }
});

module.exports = router;
