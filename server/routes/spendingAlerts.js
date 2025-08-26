const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const SpendingAlert = require('../models/SpendingAlert');
const { body, validationResult } = require('express-validator');

// Get all spending alerts for a user
router.get('/', auth, async (req, res) => {
  try {
    const alerts = await SpendingAlert.find({ 
      userId: req.user.id,
      isDismissed: false 
    })
    .populate('categoryId', 'name')
    .sort({ createdAt: -1 });

    res.json(alerts);
  } catch (error) {
    console.error('Error fetching spending alerts:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get spending alerts by filter
router.get('/filter', auth, async (req, res) => {
  try {
    const { severity, type, isRead, actionRequired } = req.query;
    const filter = { userId: req.user.id, isDismissed: false };

    if (severity) filter.severity = severity;
    if (type) filter.type = type;
    if (isRead !== undefined) filter.isRead = isRead === 'true';
    if (actionRequired !== undefined) filter.actionRequired = actionRequired === 'true';

    const alerts = await SpendingAlert.find(filter)
      .populate('categoryId', 'name')
      .sort({ createdAt: -1 });

    res.json(alerts);
  } catch (error) {
    console.error('Error filtering spending alerts:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get spending alert statistics
router.get('/stats', auth, async (req, res) => {
  try {
    const stats = await SpendingAlert.aggregate([
      { $match: { userId: req.user.id, isDismissed: false } },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          critical: { $sum: { $cond: [{ $eq: ['$severity', 'critical'] }, 1, 0] } },
          high: { $sum: { $cond: [{ $eq: ['$severity', 'high'] }, 1, 0] } },
          medium: { $sum: { $cond: [{ $eq: ['$severity', 'medium'] }, 1, 0] } },
          low: { $sum: { $cond: [{ $eq: ['$severity', 'low'] }, 1, 0] } },
          unread: { $sum: { $cond: [{ $eq: ['$isRead', false] }, 1, 0] } },
          actionRequired: { $sum: { $cond: [{ $eq: ['$actionRequired', true] }, 1, 0] } }
        }
      }
    ]);

    res.json(stats[0] || {
      total: 0,
      critical: 0,
      high: 0,
      medium: 0,
      low: 0,
      unread: 0,
      actionRequired: 0
    });
  } catch (error) {
    console.error('Error fetching spending alert stats:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Mark alert as read
router.patch('/:id/read', auth, async (req, res) => {
  try {
    const alert = await SpendingAlert.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      { isRead: true },
      { new: true }
    );

    if (!alert) {
      return res.status(404).json({ message: 'Alert not found' });
    }

    res.json(alert);
  } catch (error) {
    console.error('Error marking alert as read:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Dismiss alert
router.patch('/:id/dismiss', auth, async (req, res) => {
  try {
    const alert = await SpendingAlert.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      { isDismissed: true },
      { new: true }
    );

    if (!alert) {
      return res.status(404).json({ message: 'Alert not found' });
    }

    res.json(alert);
  } catch (error) {
    console.error('Error dismissing alert:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Snooze alert
router.patch('/:id/snooze', auth, [
  body('hours').isInt({ min: 1, max: 168 }).withMessage('Hours must be between 1 and 168')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { hours } = req.body;
    const alert = await SpendingAlert.findOne({ _id: req.params.id, userId: req.user.id });

    if (!alert) {
      return res.status(404).json({ message: 'Alert not found' });
    }

    await alert.snooze(hours);
    res.json(alert);
  } catch (error) {
    console.error('Error snoozing alert:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create custom spending alert
router.post('/', auth, [
  body('type').isIn(['overspending', 'budget_limit', 'unusual_spending', 'category_alert']),
  body('severity').isIn(['low', 'medium', 'high', 'critical']),
  body('title').trim().isLength({ min: 1, max: 100 }),
  body('message').trim().isLength({ min: 1, max: 500 }),
  body('amount').isFloat({ min: 0 }),
  body('threshold').isFloat({ min: 0 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      type,
      severity,
      title,
      message,
      categoryId,
      amount,
      threshold,
      actionRequired
    } = req.body;

    const alert = new SpendingAlert({
      userId: req.user.id,
      type,
      severity,
      title,
      message,
      categoryId,
      amount,
      threshold,
      actionRequired: actionRequired || false
    });

    await alert.save();
    res.status(201).json(alert);
  } catch (error) {
    console.error('Error creating spending alert:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete spending alert
router.delete('/:id', auth, async (req, res) => {
  try {
    const alert = await SpendingAlert.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id
    });

    if (!alert) {
      return res.status(404).json({ message: 'Alert not found' });
    }

    res.json({ message: 'Alert deleted successfully' });
  } catch (error) {
    console.error('Error deleting spending alert:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Bulk mark alerts as read
router.patch('/bulk/read', auth, async (req, res) => {
  try {
    const { alertIds } = req.body;

    if (!alertIds || !Array.isArray(alertIds)) {
      return res.status(400).json({ message: 'Alert IDs array is required' });
    }

    const result = await SpendingAlert.updateMany(
      { _id: { $in: alertIds }, userId: req.user.id },
      { isRead: true }
    );

    res.json({ message: `${result.modifiedCount} alerts marked as read` });
  } catch (error) {
    console.error('Error bulk marking alerts as read:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Bulk dismiss alerts
router.patch('/bulk/dismiss', auth, async (req, res) => {
  try {
    const { alertIds } = req.body;

    if (!alertIds || !Array.isArray(alertIds)) {
      return res.status(400).json({ message: 'Alert IDs array is required' });
    }

    const result = await SpendingAlert.updateMany(
      { _id: { $in: alertIds }, userId: req.user.id },
      { isDismissed: true }
    );

    res.json({ message: `${result.modifiedCount} alerts dismissed` });
  } catch (error) {
    console.error('Error bulk dismissing alerts:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
