const express = require('express');
const { body, validationResult } = require('express-validator');
const auth = require('../middleware/auth');
const Category = require('../models/Category');
const User = require('../models/User');

const router = express.Router();

// @route   GET /api/budget
// @desc    Get user budget information
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const categories = await Category.find({
      user: req.user.id,
      'budget.amount': { $exists: true, $gt: 0 },
      isActive: true
    }).sort('name');

    // Get user's currency preference
    const user = await User.findById(req.user.id).select('currency');
    
    const budgetData = categories.map(category => ({
      id: category._id,
      name: category.name,
      color: category.color,
      icon: category.icon,
      budget: category.budget,
      spent: category.metadata.totalAmount || 0,
      remaining: (category.budget.amount || 0) - (category.metadata.totalAmount || 0),
      progress: category.budgetProgress,
      currency: user.currency || 'USD'
    }));

    res.json({ budgets: budgetData });

  } catch (error) {
    console.error('Get budget error:', error);
    res.status(500).json({ error: 'Server error while fetching budget' });
  }
});

// @route   POST /api/budget
// @desc    Set budget for a category
// @access  Private
router.post('/', [
  auth,
  [
    body('categoryId')
      .isMongoId()
      .withMessage('Valid category ID is required'),
    body('amount')
      .isFloat({ min: 0.01 })
      .withMessage('Budget amount must be a positive number'),
    body('period')
      .optional()
      .isIn(['daily', 'weekly', 'monthly', 'quarterly', 'yearly'])
      .withMessage('Invalid budget period')
  ]
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { categoryId, amount, period = 'monthly', startDate, endDate, rollover = false } = req.body;

    const category = await Category.findOne({
      _id: categoryId,
      user: req.user.id
    });

    if (!category) {
      return res.status(404).json({ error: 'Category not found' });
    }

    category.budget = {
      amount,
      period,
      startDate: startDate || new Date(),
      endDate,
      rollover
    };

    await category.save();

    res.json({
      message: 'Budget set successfully',
      budget: category.budget
    });

  } catch (error) {
    console.error('Set budget error:', error);
    res.status(500).json({ error: 'Server error while setting budget' });
  }
});

// @route   PUT /api/budget/:categoryId
// @desc    Update budget for a category
// @access  Private
router.put('/:categoryId', [
  auth,
  [
    body('amount')
      .optional()
      .isFloat({ min: 0.01 })
      .withMessage('Budget amount must be a positive number'),
    body('period')
      .optional()
      .isIn(['daily', 'weekly', 'monthly', 'quarterly', 'yearly'])
      .withMessage('Invalid budget period')
  ]
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { amount, period, startDate, endDate, rollover } = req.body;

    const category = await Category.findOne({
      _id: req.params.categoryId,
      user: req.user.id
    });

    if (!category) {
      return res.status(404).json({ error: 'Category not found' });
    }

    if (amount !== undefined) category.budget.amount = amount;
    if (period !== undefined) category.budget.period = period;
    if (startDate !== undefined) category.budget.startDate = startDate;
    if (endDate !== undefined) category.budget.endDate = endDate;
    if (rollover !== undefined) category.budget.rollover = rollover;

    await category.save();

    res.json({
      message: 'Budget updated successfully',
      budget: category.budget
    });

  } catch (error) {
    console.error('Update budget error:', error);
    res.status(500).json({ error: 'Server error while updating budget' });
  }
});

// @route   DELETE /api/budget/:categoryId
// @desc    Remove budget from a category
// @access  Private
router.delete('/:categoryId', auth, async (req, res) => {
  try {
    const category = await Category.findOne({
      _id: req.params.categoryId,
      user: req.user.id
    });

    if (!category) {
      return res.status(404).json({ error: 'Category not found' });
    }

    category.budget = undefined;
    await category.save();

    res.json({ message: 'Budget removed successfully' });

  } catch (error) {
    console.error('Remove budget error:', error);
    res.status(500).json({ error: 'Server error while removing budget' });
  }
});

module.exports = router;
