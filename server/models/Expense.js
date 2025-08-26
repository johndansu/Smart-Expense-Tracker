const mongoose = require('mongoose');

const expenseSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  title: {
    type: String,
    required: [true, 'Expense title is required'],
    trim: true,
    maxlength: [100, 'Title cannot exceed 100 characters']
  },
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  amount: {
    type: Number,
    required: [true, 'Amount is required'],
    min: [0.01, 'Amount must be greater than 0'],
    max: [999999.99, 'Amount cannot exceed 999,999.99']
  },
  currency: {
    type: String,
    default: 'USD',
    enum: ['USD', 'EUR', 'GBP', 'CAD', 'AUD', 'JPY', 'CHF', 'CNY', 'INR', 'NGN']
  },
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: [true, 'Category is required'],
    index: true
  },
  subcategory: {
    type: String,
    trim: true,
    maxlength: [50, 'Subcategory cannot exceed 50 characters']
  },
  date: {
    type: Date,
    required: [true, 'Date is required'],
    default: Date.now,
    index: true
  },
  paymentMethod: {
    type: String,
    enum: ['cash', 'credit_card', 'debit_card', 'bank_transfer', 'digital_wallet', 'check', 'other'],
    default: 'cash'
  },
  status: {
    type: String,
    enum: ['pending', 'completed', 'cancelled', 'refunded'],
    default: 'completed'
  },
  tags: [{
    type: String,
    trim: true,
    maxlength: [30, 'Tag cannot exceed 30 characters']
  }],
  location: {
    name: String,
    address: String,
    coordinates: {
      latitude: Number,
      longitude: Number
    }
  },
  receipt: {
    image: String,
    ocrData: {
      merchant: String,
      total: Number,
      items: [{
        name: String,
        quantity: Number,
        price: Number
      }],
      tax: Number,
      tip: Number
    }
  },
  recurring: {
    isRecurring: {
      type: Boolean,
      default: false
    },
    frequency: {
      type: String,
      enum: ['daily', 'weekly', 'monthly', 'quarterly', 'yearly']
    },
    interval: {
      type: Number,
      default: 1
    },
    endDate: Date,
    nextDueDate: Date
  },
  split: {
    isSplit: {
      type: Boolean,
      default: false
    },
    participants: [{
      user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      amount: Number,
      status: {
        type: String,
        enum: ['pending', 'paid', 'declined'],
        default: 'pending'
      }
    }]
  },
  notes: {
    type: String,
    trim: true,
    maxlength: [1000, 'Notes cannot exceed 1000 characters']
  },
  attachments: [{
    filename: String,
    originalName: String,
    mimeType: String,
    size: Number,
    url: String
  }],
  metadata: {
    source: {
      type: String,
      enum: ['manual', 'import', 'ocr', 'api', 'bank_sync'],
      default: 'manual'
    },
    importId: String,
    externalId: String,
    lastSync: Date
  },
  aiInsights: {
    category: {
      confidence: Number,
      suggestions: [String]
    },
    fraud: {
      risk: {
        type: String,
        enum: ['low', 'medium', 'high'],
        default: 'low'
      },
      score: Number,
      flags: [String]
    },
    optimization: {
      suggestions: [String],
      potentialSavings: Number
    }
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for formatted amount
expenseSchema.virtual('formattedAmount').get(function() {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: this.currency
  }).format(this.amount);
});

// Virtual for expense age
expenseSchema.virtual('age').get(function() {
  const now = new Date();
  const expenseDate = new Date(this.date);
  const diffTime = Math.abs(now - expenseDate);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
  if (diffDays < 365) return `${Math.floor(diffDays / 30)} months ago`;
  return `${Math.floor(diffDays / 365)} years ago`;
});

// Indexes for better query performance
expenseSchema.index({ user: 1, date: -1 });
expenseSchema.index({ user: 1, category: 1, date: -1 });
expenseSchema.index({ user: 1, amount: -1 });
expenseSchema.index({ user: 1, status: 1 });
expenseSchema.index({ user: 1, tags: 1 });
expenseSchema.index({ 'recurring.isRecurring': 1, 'recurring.nextDueDate': 1 });
expenseSchema.index({ 'split.isSplit': 1, 'split.participants.user': 1 });

// Pre-save middleware to update recurring expenses
expenseSchema.pre('save', function(next) {
  if (this.recurring.isRecurring && this.recurring.frequency && this.recurring.interval) {
    if (!this.recurring.nextDueDate) {
      this.recurring.nextDueDate = this.calculateNextDueDate();
    }
  }
  next();
});

// Method to calculate next due date for recurring expenses
expenseSchema.methods.calculateNextDueDate = function() {
  if (!this.recurring.frequency || !this.recurring.interval) return null;
  
  const date = new Date(this.date);
  const interval = this.recurring.interval;
  
  switch (this.recurring.frequency) {
    case 'daily':
      date.setDate(date.getDate() + interval);
      break;
    case 'weekly':
      date.setDate(date.getDate() + (interval * 7));
      break;
    case 'monthly':
      date.setMonth(date.getMonth() + interval);
      break;
    case 'quarterly':
      date.setMonth(date.getMonth() + (interval * 3));
      break;
    case 'yearly':
      date.setFullYear(date.getFullYear() + interval);
      break;
  }
  
  return date;
};

// Static method to find expenses by date range
expenseSchema.statics.findByDateRange = function(userId, startDate, endDate) {
  return this.find({
    user: userId,
    date: {
      $gte: startDate,
      $lte: endDate
    }
  }).populate('category');
};

// Static method to find recurring expenses
expenseSchema.statics.findRecurring = function(userId) {
  return this.find({
    user: userId,
    'recurring.isRecurring': true
  });
};

// Static method to get expense statistics
expenseSchema.statics.getStats = function(userId, startDate, endDate) {
  return this.aggregate([
    {
      $match: {
        user: mongoose.Types.ObjectId(userId),
        date: { $gte: startDate, $lte: endDate }
      }
    },
    {
      $group: {
        _id: null,
        totalAmount: { $sum: '$amount' },
        count: { $sum: 1 },
        avgAmount: { $avg: '$amount' },
        minAmount: { $min: '$amount' },
        maxAmount: { $max: '$amount' }
      }
    }
  ]);
};

module.exports = mongoose.model('Expense', expenseSchema);
