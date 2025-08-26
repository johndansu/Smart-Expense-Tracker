const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  name: {
    type: String,
    required: [true, 'Category name is required'],
    trim: true,
    maxlength: [50, 'Category name cannot exceed 50 characters']
  },
  description: {
    type: String,
    trim: true,
    maxlength: [200, 'Description cannot exceed 200 characters']
  },
  icon: {
    type: String,
    default: 'tag',
    enum: [
      'tag', 'shopping-cart', 'utensils', 'car', 'home', 'heart', 'graduation-cap',
      'briefcase', 'plane', 'gamepad', 'music', 'book', 'gift', 'medical-cross',
      'dumbbell', 'camera', 'phone', 'wifi', 'lightning', 'droplet', 'leaf'
    ]
  },
  color: {
    type: String,
    default: '#3B82F6',
    validate: {
      validator: function(v) {
        return /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/.test(v);
      },
      message: 'Color must be a valid hex color code'
    }
  },
  parent: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    default: null
  },
  children: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category'
  }],
  level: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  path: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category'
  }],
  isDefault: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: true
  },
  budget: {
    amount: {
      type: Number,
      min: [0, 'Budget amount cannot be negative']
    },
    period: {
      type: String,
      enum: ['daily', 'weekly', 'monthly', 'quarterly', 'yearly'],
      default: 'monthly'
    },
    startDate: Date,
    endDate: Date,
    rollover: {
      type: Boolean,
      default: false
    }
  },
  rules: [{
    name: String,
    condition: {
      type: String,
      enum: ['contains', 'starts_with', 'ends_with', 'regex', 'amount_greater', 'amount_less'],
      required: true
    },
    value: mongoose.Schema.Types.Mixed,
    action: {
      type: String,
      enum: ['auto_categorize', 'flag', 'notify'],
      required: true
    },
    isActive: {
      type: Boolean,
      default: true
    }
  }],
  metadata: {
    totalExpenses: {
      type: Number,
      default: 0
    },
    totalAmount: {
      type: Number,
      default: 0
    },
    lastUsed: Date,
    usageCount: {
      type: Number,
      default: 0
    }
  },
  aiSuggestions: {
    confidence: Number,
    alternatives: [String],
    lastUpdated: Date
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for full path name
categorySchema.virtual('fullPath').get(function() {
  if (!this.path || !Array.isArray(this.path) || this.path.length === 0) return this.name;
  return this.path.map(cat => cat.name).join(' > ') + ' > ' + this.name;
});

// Virtual for budget status
categorySchema.virtual('budgetStatus').get(function() {
  if (!this.budget || !this.budget.amount) return 'no-budget';
  
  const now = new Date();
  const startDate = this.budget.startDate || new Date(now.getFullYear(), now.getMonth(), 1);
  const endDate = this.budget.endDate || new Date(now.getFullYear(), now.getMonth() + 1, 0);
  
  if (now < startDate) return 'not-started';
  if (now > endDate) return 'expired';
  
  const spent = (this.metadata && this.metadata.totalAmount) || 0;
  const remaining = this.budget.amount - spent;
  
  if (remaining <= 0) return 'exceeded';
  if (remaining <= this.budget.amount * 0.1) return 'critical';
  if (remaining <= this.budget.amount * 0.25) return 'warning';
  return 'good';
});

// Virtual for budget progress
categorySchema.virtual('budgetProgress').get(function() {
  if (!this.budget || !this.budget.amount) return 0;
  const spent = (this.metadata && this.metadata.totalAmount) || 0;
  return Math.min((spent / this.budget.amount) * 100, 100);
});

// Indexes for better query performance
categorySchema.index({ user: 1, name: 1 });
categorySchema.index({ user: 1, parent: 1 });
categorySchema.index({ user: 1, level: 1 });
categorySchema.index({ user: 1, isActive: 1 });
categorySchema.index({ user: 1, 'budget.period': 1 });

// Pre-save middleware to update level and path
categorySchema.pre('save', async function(next) {
  if (this.isModified('parent')) {
    if (this.parent) {
      const parentCategory = await this.constructor.findById(this.parent);
      if (parentCategory) {
        this.level = parentCategory.level + 1;
        this.path = [...parentCategory.path, parentCategory._id];
      }
    } else {
      this.level = 0;
      this.path = [];
    }
  }
  next();
});

// Pre-save middleware to update parent's children
categorySchema.pre('save', async function(next) {
  if (this.isModified('parent')) {
    // Remove from old parent's children
    if (this._oldParent) {
      await this.constructor.findByIdAndUpdate(
        this._oldParent,
        { $pull: { children: this._id } }
      );
    }
    
    // Add to new parent's children
    if (this.parent) {
      await this.constructor.findByIdAndUpdate(
        this.parent,
        { $addToSet: { children: this._id } }
      );
    }
  }
  next();
});

// Pre-save middleware to store old parent for cleanup
categorySchema.pre('save', function(next) {
  if (this.isModified('parent')) {
    // Store the current parent before it changes
    if (!this._oldParent && this.parent !== undefined) {
      this._oldParent = this.parent;
    }
  }
  next();
});

// Static method to get category tree
categorySchema.statics.getTree = function(userId) {
  return this.find({ user: userId, parent: null, isActive: true })
    .populate({
      path: 'children',
      match: { isActive: true },
      populate: {
        path: 'children',
        match: { isActive: true }
      }
    })
    .sort('name');
};

// Static method to get categories by level
categorySchema.statics.getByLevel = function(userId, level) {
  return this.find({ user: userId, level: level, isActive: true }).sort('name');
};

// Static method to get budget categories
categorySchema.statics.getBudgetCategories = function(userId) {
  return this.find({
    user: userId,
    'budget.amount': { $exists: true, $gt: 0 },
    isActive: true
  }).sort('name');
};

// Static method to update category statistics
categorySchema.statics.updateStats = async function(categoryId) {
  const Expense = mongoose.model('Expense');
  
  const stats = await Expense.aggregate([
    { $match: { category: mongoose.Types.ObjectId(categoryId) } },
    {
      $group: {
        _id: null,
        totalExpenses: { $sum: 1 },
        totalAmount: { $sum: '$amount' },
        lastUsed: { $max: '$date' }
      }
    }
  ]);
  
  if (stats.length > 0) {
    await this.findByIdAndUpdate(categoryId, {
      'metadata.totalExpenses': stats[0].totalExpenses,
      'metadata.totalAmount': stats[0].totalAmount,
      'metadata.lastUsed': stats[0].lastUsed
    });
  }
};

// Method to get all descendants
categorySchema.methods.getDescendants = function() {
  return this.constructor.find({
    path: { $in: [this._id] }
  });
};

// Method to get all ancestors
categorySchema.methods.getAncestors = function() {
  return this.constructor.find({
    _id: { $in: this.path }
  }).sort('level');
};

// Method to check if category can be deleted
categorySchema.methods.canDelete = async function() {
  const Expense = mongoose.model('Expense');
  const expenseCount = await Expense.countDocuments({ category: this._id });
  const childCount = this.children.length;
  
  return {
    canDelete: expenseCount === 0 && childCount === 0,
    reason: expenseCount > 0 ? 
      `Category has ${expenseCount} expense(s) associated with it` :
      childCount > 0 ? 
        `Category has ${childCount} child category(ies)` :
        null,
    expenseCount,
    childCount
  };
};

module.exports = mongoose.model('Category', categorySchema);
