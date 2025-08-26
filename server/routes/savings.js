const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Savings = require('../models/Savings');
const { body, validationResult } = require('express-validator');

// Get all savings for a user
router.get('/', auth, async (req, res) => {
  try {
    const savings = await Savings.find({ userId: req.user.id })
      .sort({ createdAt: -1 });

    res.json(savings);
  } catch (error) {
    console.error('Error fetching savings:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get savings by status
router.get('/status/:status', auth, async (req, res) => {
  try {
    const { status } = req.params;
    const savings = await Savings.find({ 
      userId: req.user.id,
      status 
    }).sort({ createdAt: -1 });

    res.json(savings);
  } catch (error) {
    console.error('Error fetching savings by status:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get savings by type
router.get('/type/:type', auth, async (req, res) => {
  try {
    const { type } = req.params;
    const savings = await Savings.find({ 
      userId: req.user.id,
      type 
    }).sort({ createdAt: -1 });

    res.json(savings);
  } catch (error) {
    console.error('Error fetching savings by type:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get savings statistics
router.get('/stats', auth, async (req, res) => {
  try {
    const stats = await Savings.aggregate([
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
          totalMonthlyGoal: { $sum: '$monthlyGoal' },
          totalInterestRate: { $avg: '$interestRate' }
        }
      }
    ]);

    const result = stats[0] || {
      total: 0,
      active: 0,
      completed: 0,
      paused: 0,
      cancelled: 0,
      totalTargetAmount: 0,
      totalCurrentAmount: 0,
      totalMonthlyGoal: 0,
      totalInterestRate: 0
    };

    // Calculate additional metrics
    result.totalRemaining = result.totalTargetAmount - result.totalCurrentAmount;
    result.overallProgress = result.totalTargetAmount > 0 ? 
      (result.totalCurrentAmount / result.totalTargetAmount) * 100 : 0;
    result.averageInterestRate = result.totalInterestRate || 0;

    res.json(result);
  } catch (error) {
    console.error('Error fetching savings stats:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get a specific savings goal
router.get('/:id', auth, async (req, res) => {
  try {
    const savings = await Savings.findOne({
      _id: req.params.id,
      userId: req.user.id
    });

    if (!savings) {
      return res.status(404).json({ message: 'Savings goal not found' });
    }

    res.json(savings);
  } catch (error) {
    console.error('Error fetching savings goal:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create a new savings goal
router.post('/', auth, [
  body('name').trim().isLength({ min: 1, max: 100 }).withMessage('Name is required and must be less than 100 characters'),
  body('type').isIn(['emergency_fund', 'vacation', 'house_down_payment', 'car_purchase', 'retirement', 'education', 'wedding', 'other']),
  body('targetAmount').isFloat({ min: 0.01 }).withMessage('Target amount must be greater than 0'),
  body('monthlyGoal').optional().isFloat({ min: 0 }),
  body('interestRate').optional().isFloat({ min: 0, max: 100 }),
  body('targetDate').optional().isISO8601(),
  body('priority').optional().isIn(['low', 'medium', 'high', 'urgent']),
  body('category').optional().trim().isLength({ max: 100 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      name,
      description,
      type,
      targetAmount,
      currentAmount = 0,
      monthlyGoal = 0,
      interestRate = 0,
      targetDate,
      priority = 'medium',
      category
    } = req.body;

    const savings = new Savings({
      userId: req.user.id,
      name,
      description,
      type,
      targetAmount,
      currentAmount,
      monthlyGoal,
      interestRate,
      targetDate,
      priority,
      category
    });

    await savings.save();
    res.status(201).json(savings);
  } catch (error) {
    console.error('Error creating savings goal:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update a savings goal
router.put('/:id', auth, [
  body('name').optional().trim().isLength({ min: 1, max: 100 }),
  body('type').optional().isIn(['emergency_fund', 'vacation', 'house_down_payment', 'car_purchase', 'retirement', 'education', 'wedding', 'other']),
  body('targetAmount').optional().isFloat({ min: 0.01 }),
  body('monthlyGoal').optional().isFloat({ min: 0 }),
  body('interestRate').optional().isFloat({ min: 0, max: 100 }),
  body('targetDate').optional().isISO8601(),
  body('priority').optional().isIn(['low', 'medium', 'high', 'urgent']),
  body('category').optional().trim().isLength({ max: 100 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const savings = await Savings.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      req.body,
      { new: true, runValidators: true }
    );

    if (!savings) {
      return res.status(404).json({ message: 'Savings goal not found' });
    }

    res.json(savings);
  } catch (error) {
    console.error('Error updating savings goal:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Add contribution to savings
router.post('/:id/contribution', auth, [
  body('amount').isFloat({ min: 0.01 }).withMessage('Contribution amount must be greater than 0'),
  body('source').optional().trim().isLength({ max: 100 }),
  body('note').optional().trim().isLength({ max: 500 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { amount, source, note } = req.body;
    const savings = await Savings.findOne({ _id: req.params.id, userId: req.user.id });

    if (!savings) {
      return res.status(404).json({ message: 'Savings goal not found' });
    }

    await savings.addContribution(amount, source, note);
    res.json(savings);
  } catch (error) {
    console.error('Error adding contribution:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Add withdrawal from savings
router.post('/:id/withdrawal', auth, [
  body('amount').isFloat({ min: 0.01 }).withMessage('Withdrawal amount must be greater than 0'),
  body('reason').optional().trim().isLength({ max: 100 }),
  body('note').optional().trim().isLength({ max: 500 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { amount, reason, note } = req.body;
    const savings = await Savings.findOne({ _id: req.params.id, userId: req.user.id });

    if (!savings) {
      return res.status(404).json({ message: 'Savings goal not found' });
    }

    await savings.addWithdrawal(amount, reason, note);
    res.json(savings);
  } catch (error) {
    console.error('Error adding withdrawal:', error);
    res.status(500).json({ message: error.message || 'Server error' });
  }
});

// Update monthly goal
router.patch('/:id/monthly-goal', auth, [
  body('amount').isFloat({ min: 0 }).withMessage('Monthly goal must be a non-negative number')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { amount } = req.body;
    const savings = await Savings.findOne({ _id: req.params.id, userId: req.user.id });

    if (!savings) {
      return res.status(404).json({ message: 'Savings goal not found' });
    }

    await savings.updateMonthlyGoal(amount);
    res.json(savings);
  } catch (error) {
    console.error('Error updating monthly goal:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Pause savings
router.patch('/:id/pause', auth, async (req, res) => {
  try {
    const savings = await Savings.findOne({ _id: req.params.id, userId: req.user.id });

    if (!savings) {
      return res.status(404).json({ message: 'Savings goal not found' });
    }

    await savings.pause();
    res.json(savings);
  } catch (error) {
    console.error('Error pausing savings:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Resume savings
router.patch('/:id/resume', auth, async (req, res) => {
  try {
    const savings = await Savings.findOne({ _id: req.params.id, userId: req.user.id });

    if (!savings) {
      return res.status(404).json({ message: 'Savings goal not found' });
    }

    await savings.resume();
    res.json(savings);
  } catch (error) {
    console.error('Error resuming savings:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Cancel savings
router.patch('/:id/cancel', auth, async (req, res) => {
  try {
    const savings = await Savings.findOne({ _id: req.params.id, userId: req.user.id });

    if (!savings) {
      return res.status(404).json({ message: 'Savings goal not found' });
    }

    await savings.cancel();
    res.json(savings);
  } catch (error) {
    console.error('Error cancelling savings:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Enable auto-transfer
router.post('/:id/auto-transfer', auth, [
  body('amount').isFloat({ min: 0.01 }).withMessage('Auto-transfer amount must be greater than 0'),
  body('frequency').isIn(['weekly', 'biweekly', 'monthly']).withMessage('Frequency must be weekly, biweekly, or monthly')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { amount, frequency } = req.body;
    const savings = await Savings.findOne({ _id: req.params.id, userId: req.user.id });

    if (!savings) {
      return res.status(404).json({ message: 'Savings goal not found' });
    }

    await savings.enableAutoTransfer(amount, frequency);
    res.json(savings);
  } catch (error) {
    console.error('Error enabling auto-transfer:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Disable auto-transfer
router.delete('/:id/auto-transfer', auth, async (req, res) => {
  try {
    const savings = await Savings.findOne({ _id: req.params.id, userId: req.user.id });

    if (!savings) {
      return res.status(404).json({ message: 'Savings goal not found' });
    }

    await savings.disableAutoTransfer();
    res.json(savings);
  } catch (error) {
    console.error('Error disabling auto-transfer:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Add milestone to savings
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
    const savings = await Savings.findOne({ _id: req.params.id, userId: req.user.id });

    if (!savings) {
      return res.status(404).json({ message: 'Savings goal not found' });
    }

    await savings.addMilestone(amount, description);
    res.json(savings);
  } catch (error) {
    console.error('Error adding milestone:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Add note to savings
router.post('/:id/notes', auth, [
  body('content').trim().isLength({ min: 1, max: 1000 }).withMessage('Note content is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { content } = req.body;
    const savings = await Savings.findOne({ _id: req.params.id, userId: req.user.id });

    if (!savings) {
      return res.status(404).json({ message: 'Savings goal not found' });
    }

    await savings.addNote(content);
    res.json(savings);
  } catch (error) {
    console.error('Error adding note:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete a savings goal
router.delete('/:id', auth, async (req, res) => {
  try {
    const savings = await Savings.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id
    });

    if (!savings) {
      return res.status(404).json({ message: 'Savings goal not found' });
    }

    res.json({ message: 'Savings goal deleted successfully' });
  } catch (error) {
    console.error('Error deleting savings goal:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
