const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const DebtTracker = require('../models/DebtTracker');
const { body, validationResult } = require('express-validator');

// Get all debts for a user
router.get('/', auth, async (req, res) => {
  try {
    const debts = await DebtTracker.find({ userId: req.user.id })
      .sort({ createdAt: -1 });

    res.json(debts);
  } catch (error) {
    console.error('Error fetching debts:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get debts by status
router.get('/status/:status', auth, async (req, res) => {
  try {
    const { status } = req.params;
    const debts = await DebtTracker.find({ 
      userId: req.user.id,
      status 
    }).sort({ createdAt: -1 });

    res.json(debts);
  } catch (error) {
    console.error('Error fetching debts by status:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get debts by type
router.get('/type/:type', auth, async (req, res) => {
  try {
    const { type } = req.params;
    const debts = await DebtTracker.find({ 
      userId: req.user.id,
      type 
    }).sort({ createdAt: -1 });

    res.json(debts);
  } catch (error) {
    console.error('Error fetching debts by type:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get debt statistics
router.get('/stats', auth, async (req, res) => {
  try {
    const stats = await DebtTracker.aggregate([
      { $match: { userId: req.user.id } },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          active: { $sum: { $cond: [{ $eq: ['$status', 'active'] }, 1, 0] } },
          paid_off: { $sum: { $cond: [{ $eq: ['$status', 'paid_off'] }, 1, 0] } },
          defaulted: { $sum: { $cond: [{ $eq: ['$status', 'defaulted'] }, 1, 0] } },
          settled: { $sum: { $cond: [{ $eq: ['$status', 'settled'] }, 1, 0] } },
          totalOriginalBalance: { $sum: '$originalBalance' },
          totalCurrentBalance: { $sum: '$currentBalance' },
          totalCreditLimit: { $sum: { $cond: [{ $ne: ['$creditLimit', null] }, '$creditLimit', 0] } },
          totalMinimumPayment: { $sum: '$minimumPayment' },
          totalMonthlyInterest: { $sum: { $multiply: ['$currentBalance', { $divide: ['$interestRate', 1200] }] } }
        }
      }
    ]);

    const result = stats[0] || {
      total: 0,
      active: 0,
      paid_off: 0,
      defaulted: 0,
      settled: 0,
      totalOriginalBalance: 0,
      totalCurrentBalance: 0,
      totalCreditLimit: 0,
      totalMinimumPayment: 0,
      totalMonthlyInterest: 0
    };

    // Calculate additional metrics
    result.totalPaid = result.totalOriginalBalance - result.totalCurrentBalance;
    result.overallUtilization = result.totalCreditLimit > 0 ? 
      (result.totalCurrentBalance / result.totalCreditLimit) * 100 : 0;

    res.json(result);
  } catch (error) {
    console.error('Error fetching debt stats:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get a specific debt
router.get('/:id', auth, async (req, res) => {
  try {
    const debt = await DebtTracker.findOne({
      _id: req.params.id,
      userId: req.user.id
    });

    if (!debt) {
      return res.status(404).json({ message: 'Debt not found' });
    }

    res.json(debt);
  } catch (error) {
    console.error('Error fetching debt:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create a new debt
router.post('/', auth, [
  body('name').trim().isLength({ min: 1, max: 100 }).withMessage('Name is required and must be less than 100 characters'),
  body('type').isIn(['credit_card', 'personal_loan', 'mortgage', 'student_loan', 'car_loan', 'business_loan', 'other']),
  body('creditor').trim().isLength({ min: 1, max: 100 }).withMessage('Creditor is required'),
  body('originalBalance').isFloat({ min: 0 }).withMessage('Original balance must be a positive number'),
  body('currentBalance').isFloat({ min: 0 }).withMessage('Current balance must be a positive number'),
  body('interestRate').isFloat({ min: 0, max: 100 }).withMessage('Interest rate must be between 0 and 100'),
  body('minimumPayment').isFloat({ min: 0 }).withMessage('Minimum payment must be a positive number'),
  body('dueDate').isInt({ min: 1, max: 31 }).withMessage('Due date must be between 1 and 31'),
  body('priority').optional().isIn(['low', 'medium', 'high', 'urgent']),
  body('creditLimit').optional().isFloat({ min: 0 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      name,
      type,
      creditor,
      accountNumber,
      originalBalance,
      currentBalance,
      creditLimit,
      interestRate,
      minimumPayment,
      dueDate,
      priority = 'medium',
      notes
    } = req.body;

    const debt = new DebtTracker({
      userId: req.user.id,
      name,
      type,
      creditor,
      accountNumber,
      originalBalance,
      currentBalance,
      creditLimit,
      interestRate,
      minimumPayment,
      dueDate,
      priority,
      notes
    });

    await debt.save();
    res.status(201).json(debt);
  } catch (error) {
    console.error('Error creating debt:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update a debt
router.put('/:id', auth, [
  body('name').optional().trim().isLength({ min: 1, max: 100 }),
  body('type').optional().isIn(['credit_card', 'personal_loan', 'mortgage', 'student_loan', 'car_loan', 'business_loan', 'other']),
  body('creditor').optional().trim().isLength({ min: 1, max: 100 }),
  body('originalBalance').optional().isFloat({ min: 0 }),
  body('currentBalance').optional().isFloat({ min: 0 }),
  body('interestRate').optional().isFloat({ min: 0, max: 100 }),
  body('minimumPayment').optional().isFloat({ min: 0 }),
  body('dueDate').optional().isInt({ min: 1, max: 31 }),
  body('priority').optional().isIn(['low', 'medium', 'high', 'urgent']),
  body('creditLimit').optional().isFloat({ min: 0 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const debt = await DebtTracker.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      req.body,
      { new: true, runValidators: true }
    );

    if (!debt) {
      return res.status(404).json({ message: 'Debt not found' });
    }

    res.json(debt);
  } catch (error) {
    console.error('Error updating debt:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Add payment to a debt
router.post('/:id/payment', auth, [
  body('amount').isFloat({ min: 0.01 }).withMessage('Payment amount must be greater than 0'),
  body('note').optional().trim().isLength({ max: 500 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { amount, note } = req.body;
    const debt = await DebtTracker.findOne({ _id: req.params.id, userId: req.user.id });

    if (!debt) {
      return res.status(404).json({ message: 'Debt not found' });
    }

    await debt.addPayment(amount, note);
    res.json(debt);
  } catch (error) {
    console.error('Error adding payment:', error);
    res.status(500).json({ message: error.message || 'Server error' });
  }
});

// Update debt balance
router.patch('/:id/balance', auth, [
  body('newBalance').isFloat({ min: 0 }).withMessage('New balance must be a non-negative number'),
  body('note').optional().trim().isLength({ max: 500 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { newBalance, note } = req.body;
    const debt = await DebtTracker.findOne({ _id: req.params.id, userId: req.user.id });

    if (!debt) {
      return res.status(404).json({ message: 'Debt not found' });
    }

    await debt.updateBalance(newBalance, note);
    res.json(debt);
  } catch (error) {
    console.error('Error updating debt balance:', error);
    res.status(500).json({ message: error.message || 'Server error' });
  }
});

// Add alert to a debt
router.post('/:id/alerts', auth, [
  body('type').isIn(['payment_due', 'high_balance', 'interest_rate_change', 'credit_limit_change']),
  body('message').trim().isLength({ min: 1, max: 500 }).withMessage('Alert message is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { type, message } = req.body;
    const debt = await DebtTracker.findOne({ _id: req.params.id, userId: req.user.id });

    if (!debt) {
      return res.status(404).json({ message: 'Debt not found' });
    }

    await debt.addAlert(type, message);
    res.json(debt);
  } catch (error) {
    console.error('Error adding alert:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Mark alert as read
router.patch('/:id/alerts/:alertId/read', auth, async (req, res) => {
  try {
    const debt = await DebtTracker.findOne({ _id: req.params.id, userId: req.user.id });

    if (!debt) {
      return res.status(404).json({ message: 'Debt not found' });
    }

    await debt.markAlertAsRead(req.params.alertId);
    res.json(debt);
  } catch (error) {
    console.error('Error marking alert as read:', error);
    res.status(500).json({ message: error.message || 'Server error' });
  }
});

// Calculate debt-to-income ratio
router.post('/:id/dti', auth, [
  body('monthlyIncome').isFloat({ min: 0.01 }).withMessage('Monthly income must be greater than 0')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { monthlyIncome } = req.body;
    const debt = await DebtTracker.findOne({ _id: req.params.id, userId: req.user.id });

    if (!debt) {
      return res.status(404).json({ message: 'Debt not found' });
    }

    const dti = debt.calculateDTI(monthlyIncome);
    res.json({ 
      debtId: debt._id,
      debtName: debt.name,
      monthlyIncome,
      monthlyDebtPayment: debt.minimumPayment,
      debtToIncomeRatio: dti,
      interpretation: dti <= 28 ? 'Good' : dti <= 36 ? 'Acceptable' : 'High risk'
    });
  } catch (error) {
    console.error('Error calculating DTI:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete a debt
router.delete('/:id', auth, async (req, res) => {
  try {
    const debt = await DebtTracker.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id
    });

    if (!debt) {
      return res.status(404).json({ message: 'Debt not found' });
    }

    res.json({ message: 'Debt deleted successfully' });
  } catch (error) {
    console.error('Error deleting debt:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
