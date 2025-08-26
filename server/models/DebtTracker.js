const mongoose = require('mongoose');

const debtTrackerSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  type: {
    type: String,
    enum: ['credit_card', 'personal_loan', 'mortgage', 'student_loan', 'car_loan', 'business_loan', 'other'],
    required: true
  },
  creditor: {
    type: String,
    required: true,
    trim: true
  },
  accountNumber: {
    type: String,
    trim: true
  },
  originalBalance: {
    type: Number,
    required: true,
    min: 0
  },
  currentBalance: {
    type: Number,
    required: true,
    min: 0
  },
  creditLimit: {
    type: Number,
    min: 0
  },
  interestRate: {
    type: Number,
    required: true,
    min: 0
  },
  minimumPayment: {
    type: Number,
    required: true,
    min: 0
  },
  dueDate: {
    type: Number, // Day of month (1-31)
    required: true,
    min: 1,
    max: 31
  },
  status: {
    type: String,
    enum: ['active', 'paid_off', 'defaulted', 'settled'],
    default: 'active'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  notes: {
    type: String,
    trim: true
  },
  paymentHistory: [{
    amount: {
      type: Number,
      required: true
    },
    date: {
      type: Date,
      required: true
    },
    note: {
      type: String,
      trim: true
    }
  }],
  alerts: [{
    type: {
      type: String,
      enum: ['payment_due', 'high_balance', 'interest_rate_change', 'credit_limit_change'],
      required: true
    },
    message: {
      type: String,
      required: true
    },
    isRead: {
      type: Boolean,
      default: false
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }]
}, {
  timestamps: true
});

// Index for efficient queries
debtTrackerSchema.index({ userId: 1, status: 1, dueDate: 1 });
debtTrackerSchema.index({ userId: 1, type: 1 });

// Virtual for utilization percentage
debtTrackerSchema.virtual('utilizationPercentage').get(function() {
  if (!this.creditLimit || this.creditLimit === 0) return 0;
  return (this.currentBalance / this.creditLimit) * 100;
});

// Virtual for total paid
debtTrackerSchema.virtual('totalPaid').get(function() {
  return this.originalBalance - this.currentBalance;
});

// Virtual for progress percentage
debtTrackerSchema.virtual('progressPercentage').get(function() {
  if (this.originalBalance === 0) return 0;
  return Math.min((this.totalPaid / this.originalBalance) * 100, 100);
});

// Virtual for next payment date
debtTrackerSchema.virtual('nextPaymentDate').get(function() {
  const now = new Date();
  const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, this.dueDate);
  
  // If due date has passed this month, use next month
  if (now.getDate() > this.dueDate) {
    return nextMonth;
  }
  
  // Use this month's due date
  return new Date(now.getFullYear(), now.getMonth(), this.dueDate);
});

// Virtual for days until payment
debtTrackerSchema.virtual('daysUntilPayment').get(function() {
  const nextPayment = this.nextPaymentDate;
  const now = new Date();
  const diffTime = nextPayment.getTime() - now.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
});

// Virtual for monthly interest
debtTrackerSchema.virtual('monthlyInterest').get(function() {
  return (this.currentBalance * this.interestRate) / 100 / 12;
});

// Method to add payment
debtTrackerSchema.methods.addPayment = function(amount, note = '') {
  if (amount > this.currentBalance) {
    throw new Error('Payment amount cannot exceed current balance');
  }
  
  this.currentBalance -= amount;
  this.paymentHistory.push({
    amount,
    date: new Date(),
    note
  });
  
  // Check if debt is paid off
  if (this.currentBalance <= 0) {
    this.status = 'paid_off';
    this.currentBalance = 0;
  }
  
  return this.save();
};

// Method to update balance
debtTrackerSchema.methods.updateBalance = function(newBalance, note = '') {
  if (newBalance < 0) {
    throw new Error('Balance cannot be negative');
  }
  
  const difference = this.currentBalance - newBalance;
  this.currentBalance = newBalance;
  
  if (difference > 0) {
    this.paymentHistory.push({
      amount: difference,
      date: new Date(),
      note: note || 'Balance adjustment'
    });
  }
  
  return this.save();
};

// Method to add alert
debtTrackerSchema.methods.addAlert = function(type, message) {
  this.alerts.push({
    type,
    message,
    isRead: false
  });
  return this.save();
};

// Method to mark alert as read
debtTrackerSchema.methods.markAlertAsRead = function(alertId) {
  const alert = this.alerts.id(alertId);
  if (alert) {
    alert.isRead = true;
    return this.save();
  }
  throw new Error('Alert not found');
};

// Method to calculate debt-to-income ratio (if income is provided)
debtTrackerSchema.methods.calculateDTI = function(monthlyIncome) {
  if (!monthlyIncome || monthlyIncome <= 0) return null;
  
  const monthlyDebtPayments = this.minimumPayment;
  return (monthlyDebtPayments / monthlyIncome) * 100;
};

module.exports = mongoose.model('DebtTracker', debtTrackerSchema);
