const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const FinancialGoal = require('../models/FinancialGoal');
const { body, validationResult } = require('express-validator');

// Get all financial goals for a user
router.get('/', auth, async (req, res) => {
  try {
    const goals = await FinancialGoal.find({ userId: req.user.id })
      .sort({ createdAt: -1 });

    res.json(goals);
  } catch (error) {
    console.error('Error fetching financial goals:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get financial goals by status
router.get('/status/:status', auth, async (req, res) => {
  try {
    const { status } = req.params;
    const goals = await FinancialGoal.find({ 
      userId: req.user.id,
      status 
    }).sort({ createdAt: -1 });

    res.json(goals);
  } catch (error) {
    console.error('Error fetching financial goals by status:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get financial goals by type
router.get('/type/:type', auth, async (req, res) => {
  try {
    const { type } = req.params;
    const goals = await FinancialGoal.find({ 
      userId: req.user.id,
      type 
    }).sort({ createdAt: -1 });

    res.json(goals);
  } catch (error) {
    console.error('Error fetching financial goals by type:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get financial goal statistics
router.get('/stats', auth, async (req, res) => {
  try {
    const stats = await FinancialGoal.aggregate([
      { $match: { userId: req.user.id } },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          active: { $sum: { $cond: [{ $eq: ['$status', 'active'] }, 1, 0] } },
          completed: { $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] } },
          paused: { $sum: { $cond: [{ $eq: ['$status', 'paused'] }, 1, 0] } },
          cancelled: { $sum: { $cond: [{ $eq: ['$status', 'cancelled'] }, 1, 0] } },
          totalTargetAmount: { $sum: '$targetAmount' },
          totalCurrentAmount: { $sum: '$currentAmount' },
          totalMonthlyContribution: { $sum: '$monthlyContribution' }
        }
      }
    ]);

    res.json(stats[0] || {
      total: 0,
      active: 0,
      completed: 0,
      paused: 0,
      cancelled: 0,
      totalTargetAmount: 0,
      totalCurrentAmount: 0,
      totalMonthlyContribution: 0
    });
  } catch (error) {
    console.error('Error fetching financial goal stats:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get a specific financial goal
router.get('/:id', auth, async (req, res) => {
  try {
    const goal = await FinancialGoal.findOne({
      _id: req.params.id,
      userId: req.user.id
    });

    if (!goal) {
      return res.status(404).json({ message: 'Financial goal not found' });
    }

    res.json(goal);
  } catch (error) {
    console.error('Error fetching financial goal:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create a new financial goal
router.post('/', auth, [
  body('title').trim().isLength({ min: 1, max: 100 }).withMessage('Title is required and must be less than 100 characters'),
  body('type').isIn(['savings', 'debt_payoff', 'investment', 'emergency_fund', 'purchase', 'other']),
  body('targetAmount').isFloat({ min: 0 }).withMessage('Target amount must be a positive number'),
  body('deadline').isISO8601().withMessage('Valid deadline date is required'),
  body('priority').optional().isIn(['low', 'medium', 'high', 'urgent']),
  body('monthlyContribution').optional().isFloat({ min: 0 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      title,
      description,
      type,
      targetAmount,
      currentAmount = 0,
      monthlyContribution = 0,
      deadline,
      priority = 'medium',
      category
    } = req.body;

    const goal = new FinancialGoal({
      userId: req.user.id,
      title,
      description,
      type,
      targetAmount,
      currentAmount,
      monthlyContribution,
      deadline,
      priority,
      category
    });

    await goal.save();
    res.status(201).json(goal);
  } catch (error) {
    console.error('Error creating financial goal:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update a financial goal
router.put('/:id', auth, [
  body('title').optional().trim().isLength({ min: 1, max: 100 }),
  body('type').optional().isIn(['savings', 'debt_payoff', 'investment', 'emergency_fund', 'purchase', 'other']),
  body('targetAmount').optional().isFloat({ min: 0 }),
  body('deadline').optional().isISO8601(),
  body('priority').optional().isIn(['low', 'medium', 'high', 'urgent']),
  body('monthlyContribution').optional().isFloat({ min: 0 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const goal = await FinancialGoal.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      req.body,
      { new: true, runValidators: true }
    );

    if (!goal) {
      return res.status(404).json({ message: 'Financial goal not found' });
    }

    res.json(goal);
  } catch (error) {
    console.error('Error updating financial goal:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Add contribution to a financial goal
router.post('/:id/contribution', auth, [
  body('amount').isFloat({ min: 0.01 }).withMessage('Contribution amount must be greater than 0'),
  body('note').optional().trim().isLength({ max: 500 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { amount, note } = req.body;
    const goal = await FinancialGoal.findOne({ _id: req.params.id, userId: req.user.id });

    if (!goal) {
      return res.status(404).json({ message: 'Financial goal not found' });
    }

    await goal.addContribution(amount, note);
    res.json(goal);
  } catch (error) {
    console.error('Error adding contribution:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update monthly contribution
router.patch('/:id/monthly-contribution', auth, [
  body('amount').isFloat({ min: 0 }).withMessage('Monthly contribution must be a non-negative number')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { amount } = req.body;
    const goal = await FinancialGoal.findOne({ _id: req.params.id, userId: req.user.id });

    if (!goal) {
      return res.status(404).json({ message: 'Financial goal not found' });
    }

    await goal.updateMonthlyContribution(amount);
    res.json(goal);
  } catch (error) {
    console.error('Error updating monthly contribution:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Pause a financial goal
router.patch('/:id/pause', auth, async (req, res) => {
  try {
    const goal = await FinancialGoal.findOne({ _id: req.params.id, userId: req.user.id });

    if (!goal) {
      return res.status(404).json({ message: 'Financial goal not found' });
    }

    await goal.pause();
    res.json(goal);
  } catch (error) {
    console.error('Error pausing financial goal:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Resume a financial goal
router.patch('/:id/resume', auth, async (req, res) => {
  try {
    const goal = await FinancialGoal.findOne({ _id: req.params.id, userId: req.user.id });

    if (!goal) {
      return res.status(404).json({ message: 'Financial goal not found' });
    }

    await goal.resume();
    res.json(goal);
  } catch (error) {
    console.error('Error resuming financial goal:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Cancel a financial goal
router.patch('/:id/cancel', auth, async (req, res) => {
  try {
    const goal = await FinancialGoal.findOne({ _id: req.params.id, userId: req.user.id });

    if (!goal) {
      return res.status(404).json({ message: 'Financial goal not found' });
    }

    await goal.cancel();
    res.json(goal);
  } catch (error) {
    console.error('Error cancelling financial goal:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Add milestone to a financial goal
router.post('/:id/milestones', auth, [
  body('amount').isFloat({ min: 0.01 }).withMessage('Milestone amount must be greater than 0'),
  body('description').trim().isLength({ min: 1, max: 200 }).withMessage('Milestone description is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { amount, description } = req.body;
    const goal = await FinancialGoal.findOne({ _id: req.params.id, userId: req.user.id });

    if (!goal) {
      return res.status(404).json({ message: 'Financial goal not found' });
    }

    await goal.addMilestone(amount, description);
    res.json(goal);
  } catch (error) {
    console.error('Error adding milestone:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Add note to a financial goal
router.post('/:id/notes', auth, [
  body('content').trim().isLength({ min: 1, max: 1000 }).withMessage('Note content is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { content } = req.body;
    const goal = await FinancialGoal.findOne({ _id: req.params.id, userId: req.user.id });

    if (!goal) {
      return res.status(404).json({ message: 'Financial goal not found' });
    }

    await goal.addNote(content);
    res.json(goal);
  } catch (error) {
    console.error('Error adding note:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete a financial goal
router.delete('/:id', auth, async (req, res) => {
  try {
    const goal = await FinancialGoal.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id
    });

    if (!goal) {
      return res.status(404).json({ message: 'Financial goal not found' });
    }

    res.json({ message: 'Financial goal deleted successfully' });
  } catch (error) {
    console.error('Error deleting financial goal:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
