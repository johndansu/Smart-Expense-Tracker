const mongoose = require('mongoose');

const spendingAlertSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    enum: ['overspending', 'budget_limit', 'unusual_spending', 'category_alert'],
    required: true
  },
  severity: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    required: true
  },
  title: {
    type: String,
    required: true
  },
  message: {
    type: String,
    required: true
  },
  categoryId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category'
  },
  amount: {
    type: Number,
    required: true
  },
  threshold: {
    type: Number,
    required: true
  },
  isRead: {
    type: Boolean,
    default: false
  },
  isDismissed: {
    type: Boolean,
    default: false
  },
  snoozeUntil: {
    type: Date
  },
  actionRequired: {
    type: Boolean,
    default: false
  },
  metadata: {
    type: mongoose.Schema.Types.Mixed
  }
}, {
  timestamps: true
});

// Index for efficient queries
spendingAlertSchema.index({ userId: 1, isRead: 1, severity: 1 });
spendingAlertSchema.index({ userId: 1, createdAt: -1 });

// Virtual for alert age
spendingAlertSchema.virtual('ageInHours').get(function() {
  return Math.floor((Date.now() - this.createdAt) / (1000 * 60 * 60));
});

// Method to mark as read
spendingAlertSchema.methods.markAsRead = function() {
  this.isRead = true;
  return this.save();
};

// Method to dismiss
spendingAlertSchema.methods.dismiss = function() {
  this.isDismissed = true;
  return this.save();
};

// Method to snooze
spendingAlertSchema.methods.snooze = function(hours) {
  this.snoozeUntil = new Date(Date.now() + hours * 60 * 60 * 1000);
  return this.save();
};

// Static method to create overspending alert
spendingAlertSchema.statics.createOverspendingAlert = function(userId, categoryId, amount, budget) {
  const percentage = (amount / budget) * 100;
  let severity = 'low';
  
  if (percentage >= 150) severity = 'critical';
  else if (percentage >= 120) severity = 'high';
  else if (percentage >= 100) severity = 'medium';
  
  return this.create({
    userId,
    type: 'overspending',
    severity,
    title: 'Budget Overspending Alert',
    message: `You've spent ${amount.toFixed(2)} on this category, which is ${percentage.toFixed(1)}% of your budget.`,
    categoryId,
    amount,
    threshold: budget,
    actionRequired: severity === 'critical'
  });
};

module.exports = mongoose.model('SpendingAlert', spendingAlertSchema);
