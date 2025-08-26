const mongoose = require('mongoose');

const savingsSchema = new mongoose.Schema({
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
  description: {
    type: String,
    trim: true
  },
  type: {
    type: String,
    enum: ['emergency_fund', 'vacation', 'house_down_payment', 'car_purchase', 'retirement', 'education', 'wedding', 'other'],
    required: true
  },
  targetAmount: {
    type: Number,
    required: true,
    min: 0
  },
  currentAmount: {
    type: Number,
    default: 0,
    min: 0
  },
  monthlyGoal: {
    type: Number,
    default: 0,
    min: 0
  },
  interestRate: {
    type: Number,
    default: 0,
    min: 0
  },
  startDate: {
    type: Date,
    default: Date.now
  },
  targetDate: {
    type: Date
  },
  status: {
    type: String,
    enum: ['active', 'paused', 'completed', 'cancelled'],
    default: 'active'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  category: {
    type: String,
    trim: true
  },
  autoTransfer: {
    enabled: {
      type: Boolean,
      default: false
    },
    amount: {
      type: Number,
      default: 0
    },
    frequency: {
      type: String,
      enum: ['weekly', 'biweekly', 'monthly'],
      default: 'monthly'
    },
    nextTransferDate: {
      type: Date
    }
  },
  contributions: [{
    amount: {
      type: Number,
      required: true
    },
    date: {
      type: Date,
      required: true
    },
    source: {
      type: String,
      trim: true
    },
    note: {
      type: String,
      trim: true
    }
  }],
  withdrawals: [{
    amount: {
      type: Number,
      required: true
    },
    date: {
      type: Date,
      required: true
    },
    reason: {
      type: String,
      trim: true
    },
    note: {
      type: String,
      trim: true
    }
  }],
  milestones: [{
    amount: {
      type: Number,
      required: true
    },
    description: {
      type: String,
      required: true
    },
    achievedAt: {
      type: Date
    }
  }],
  notes: [{
    content: {
      type: String,
      required: true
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
savingsSchema.index({ userId: 1, status: 1, targetDate: 1 });
savingsSchema.index({ userId: 1, type: 1 });

// Virtual for progress percentage
savingsSchema.virtual('progressPercentage').get(function() {
  if (this.targetAmount === 0) return 0;
  return Math.min((this.currentAmount / this.targetAmount) * 100, 100);
});

// Virtual for remaining amount
savingsSchema.virtual('remainingAmount').get(function() {
  return Math.max(this.targetAmount - this.currentAmount, 0);
});

// Virtual for total contributed
savingsSchema.virtual('totalContributed').get(function() {
  return this.contributions.reduce((sum, contribution) => sum + contribution.amount, 0);
});

// Virtual for total withdrawn
savingsSchema.virtual('totalWithdrawn').get(function() {
  return this.withdrawals.reduce((sum, withdrawal) => sum + withdrawal.amount, 0);
});

// Virtual for net savings
savingsSchema.virtual('netSavings').get(function() {
  return this.totalContributed - this.totalWithdrawn;
});

// Virtual for estimated completion date
savingsSchema.virtual('estimatedCompletionDate').get(function() {
  if (this.monthlyGoal <= 0) return null;
  
  const remainingAmount = this.remainingAmount;
  const monthsNeeded = Math.ceil(remainingAmount / this.monthlyGoal);
  const completionDate = new Date();
  completionDate.setMonth(completionDate.getMonth() + monthsNeeded);
  
  return completionDate;
});

// Virtual for days remaining
savingsSchema.virtual('daysRemaining').get(function() {
  if (!this.targetDate) return null;
  
  const now = new Date();
  const target = new Date(this.targetDate);
  const diffTime = target.getTime() - now.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
});

// Virtual for monthly interest earned
savingsSchema.virtual('monthlyInterestEarned').get(function() {
  return (this.currentAmount * this.interestRate) / 100 / 12;
});

// Method to add contribution
savingsSchema.methods.addContribution = function(amount, source = '', note = '') {
  this.currentAmount += amount;
  
  this.contributions.push({
    amount,
    date: new Date(),
    source,
    note
  });
  
  // Check if any milestones are achieved
  this.milestones.forEach(milestone => {
    if (!milestone.achievedAt && this.currentAmount >= milestone.amount) {
      milestone.achievedAt = new Date();
    }
  });
  
  // Check if goal is completed
  if (this.currentAmount >= this.targetAmount && this.status === 'active') {
    this.status = 'completed';
  }
  
  return this.save();
};

// Method to add withdrawal
savingsSchema.methods.addWithdrawal = function(amount, reason = '', note = '') {
  if (amount > this.currentAmount) {
    throw new Error('Withdrawal amount cannot exceed current balance');
  }
  
  this.currentAmount -= amount;
  
  this.withdrawals.push({
    amount,
    date: new Date(),
    reason,
    note
  });
  
  return this.save();
};

// Method to update monthly goal
savingsSchema.methods.updateMonthlyGoal = function(newGoal) {
  this.monthlyGoal = newGoal;
  return this.save();
};

// Method to pause savings
savingsSchema.methods.pause = function() {
  this.status = 'paused';
  return this.save();
};

// Method to resume savings
savingsSchema.methods.resume = function() {
  this.status = 'active';
  return this.save();
};

// Method to cancel savings
savingsSchema.methods.cancel = function() {
  this.status = 'cancelled';
  return this.save();
};

// Method to enable auto-transfer
savingsSchema.methods.enableAutoTransfer = function(amount, frequency) {
  this.autoTransfer.enabled = true;
  this.autoTransfer.amount = amount;
  this.autoTransfer.frequency = frequency;
  
  // Calculate next transfer date
  const now = new Date();
  switch (frequency) {
    case 'weekly':
      this.autoTransfer.nextTransferDate = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
      break;
    case 'biweekly':
      this.autoTransfer.nextTransferDate = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);
      break;
    case 'monthly':
      this.autoTransfer.nextTransferDate = new Date(now.getFullYear(), now.getMonth() + 1, now.getDate());
      break;
  }
  
  return this.save();
};

// Method to disable auto-transfer
savingsSchema.methods.disableAutoTransfer = function() {
  this.autoTransfer.enabled = false;
  this.autoTransfer.amount = 0;
  this.autoTransfer.frequency = 'monthly';
  this.autoTransfer.nextTransferDate = null;
  return this.save();
};

// Method to add milestone
savingsSchema.methods.addMilestone = function(amount, description) {
  this.milestones.push({
    amount,
    description,
    achievedAt: null
  });
  return this.save();
};

// Method to add note
savingsSchema.methods.addNote = function(content) {
  this.notes.push({ content });
  return this.save();
};

module.exports = mongoose.model('Savings', savingsSchema);
