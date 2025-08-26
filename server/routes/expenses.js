const express = require('express');
const { body, validationResult } = require('express-validator');
const auth = require('../middleware/auth');
const Expense = require('../models/Expense');
const User = require('../models/User');

const router = express.Router();

// @route   GET /api/expenses
// @desc    Get user expenses
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const { page = 1, limit = 10, category, startDate, endDate, search } = req.query;
    
    const query = { user: req.user.id };
    
    if (category) query.category = category;
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    const expenses = await Expense.find(query)
      .populate('category', 'name color icon')
      .sort({ date: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Expense.countDocuments(query);

    res.json({
      expenses,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });

  } catch (error) {
    console.error('Get expenses error:', error);
    res.status(500).json({ error: 'Server error while fetching expenses' });
  }
});

// @route   POST /api/expenses
// @desc    Create new expense
// @access  Private
router.post('/', [
  auth,
  [
    body('title')
      .trim()
      .isLength({ min: 1, max: 100 })
      .withMessage('Title must be between 1 and 100 characters'),
    body('amount')
      .isFloat({ min: 0.01 })
      .withMessage('Amount must be a positive number'),
    body('category')
      .isMongoId()
      .withMessage('Valid category ID is required'),
    body('date')
      .isISO8601()
      .withMessage('Valid date is required'),
    body('paymentMethod')
      .optional()
      .isIn(['cash', 'credit_card', 'debit_card', 'bank_transfer', 'digital_wallet', 'check', 'other'])
      .withMessage('Invalid payment method'),
    body('status')
      .optional()
      .isIn(['pending', 'completed', 'cancelled', 'refunded'])
      .withMessage('Invalid status')
  ]
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      console.log('Validation errors:', errors.array());
      console.log('Request body:', req.body);
      return res.status(400).json({ errors: errors.array() });
    }

    const { title, description, amount, category, date, paymentMethod, tags, notes } = req.body;

    // Get user's currency preference
    const user = await User.findById(req.user.id).select('currency');
    
    const expense = new Expense({
      user: req.user.id,
      title,
      description,
      amount,
      currency: user.currency || 'USD',
      category,
      date: date || new Date(),
      paymentMethod,
      tags,
      notes
    });

    await expense.save();
    await expense.populate('category', 'name color icon');

    res.status(201).json({
      message: 'Expense created successfully',
      expense
    });

  } catch (error) {
    console.error('Create expense error:', error);
    res.status(500).json({ error: 'Server error while creating expense' });
  }
});

// @route   GET /api/expenses/:id
// @desc    Get expense by ID
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const expense = await Expense.findOne({
      _id: req.params.id,
      user: req.user.id
    }).populate('category', 'name color icon');

    if (!expense) {
      return res.status(404).json({ error: 'Expense not found' });
    }

    res.json({ expense });

  } catch (error) {
    console.error('Get expense error:', error);
    res.status(500).json({ error: 'Server error while fetching expense' });
  }
});

// @route   PUT /api/expenses/:id
// @desc    Update expense
// @access  Private
router.put('/:id', [
  auth,
  [
    body('title')
      .optional()
      .trim()
      .isLength({ min: 1, max: 100 })
      .withMessage('Title must be between 1 and 100 characters'),
    body('amount')
      .optional()
      .isFloat({ min: 0.01 })
      .withMessage('Amount must be a positive number'),
    body('category')
      .optional()
      .isMongoId()
      .withMessage('Valid category ID is required')
  ]
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const expense = await Expense.findOne({
      _id: req.params.id,
      user: req.user.id
    });

    if (!expense) {
      return res.status(404).json({ error: 'Expense not found' });
    }

    // Get user's currency preference
    const user = await User.findById(req.user.id).select('currency');
    
    const updateFields = ['title', 'description', 'amount', 'category', 'date', 'paymentMethod', 'tags', 'notes'];
    updateFields.forEach(field => {
      if (req.body[field] !== undefined) {
        expense[field] = req.body[field];
      }
    });
    
    // Always use user's current currency preference
    expense.currency = user.currency || 'USD';

    await expense.save();
    await expense.populate('category', 'name color icon');

    res.json({
      message: 'Expense updated successfully',
      expense
    });

  } catch (error) {
    console.error('Update expense error:', error);
    res.status(500).json({ error: 'Server error while updating expense' });
  }
});

// @route   DELETE /api/expenses/:id
// @desc    Delete expense
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const expense = await Expense.findOne({
      _id: req.params.id,
      user: req.user.id
    });

    if (!expense) {
      return res.status(404).json({ error: 'Expense not found' });
    }

    await expense.deleteOne();

    res.json({ message: 'Expense deleted successfully' });

  } catch (error) {
    console.error('Delete expense error:', error);
    res.status(500).json({ error: 'Server error while deleting expense' });
  }
});

module.exports = router;
