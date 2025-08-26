const mongoose = require('mongoose');

const financialGoalSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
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
    enum: ['savings', 'debt_payoff', 'investment', 'emergency_fund', 'purchase', 'other'],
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
  monthlyContribution: {
    type: Number,
    default: 0,
    min: 0
  },
  deadline: {
    type: Date,
    required: true
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  status: {
    type: String,
    enum: ['active', 'paused', 'completed', 'cancelled'],
    default: 'active'
  },
  category: {
    type: String,
    trim: true
  },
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
financialGoalSchema.index({ userId: 1, status: 1, deadline: 1 });
financialGoalSchema.index({ userId: 1, type: 1 });

// Virtual for progress percentage
financialGoalSchema.virtual('progressPercentage').get(function() {
  if (this.targetAmount === 0) return 0;
  return Math.min((this.currentAmount / this.targetAmount) * 100, 100);
});

// Virtual for remaining amount
financialGoalSchema.virtual('remainingAmount').get(function() {
  return Math.max(this.targetAmount - this.currentAmount, 0);
});

// Virtual for estimated completion date
financialGoalSchema.virtual('estimatedCompletionDate').get(function() {
  if (this.monthlyContribution <= 0) return null;
  
  const remainingAmount = this.remainingAmount;
  const monthsNeeded = Math.ceil(remainingAmount / this.monthlyContribution);
  const completionDate = new Date();
  completionDate.setMonth(completionDate.getMonth() + monthsNeeded);
  
  return completionDate;
});

// Virtual for days remaining
financialGoalSchema.virtual('daysRemaining').get(function() {
  const now = new Date();
  const deadline = new Date(this.deadline);
  const diffTime = deadline.getTime() - now.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
});

// Method to add contribution
financialGoalSchema.methods.addContribution = function(amount, note = '') {
  this.currentAmount += amount;
  
  if (note) {
    this.notes.push({ content: note });
  }
  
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

// Method to update monthly contribution
financialGoalSchema.methods.updateMonthlyContribution = function(newAmount) {
  this.monthlyContribution = newAmount;
  return this.save();
};

// Method to pause goal
financialGoalSchema.methods.pause = function() {
  this.status = 'paused';
  return this.save();
};

// Method to resume goal
financialGoalSchema.methods.resume = function() {
  this.status = 'active';
  return this.save();
};

// Method to cancel goal
financialGoalSchema.methods.cancel = function() {
  this.status = 'cancelled';
  return this.save();
};

module.exports = mongoose.model('FinancialGoal', financialGoalSchema);
