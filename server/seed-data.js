const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Category = require('./models/Category');
const Expense = require('./models/Expense');
require('dotenv').config({ path: './server/.env' });

const sampleCategories = [
  { name: 'Food & Dining', color: '#EF4444', icon: 'utensils' },
  { name: 'Transportation', color: '#3B82F6', icon: 'car' },
  { name: 'Entertainment', color: '#8B5CF6', icon: 'film' },
  { name: 'Shopping', color: '#10B981', icon: 'shopping-bag' },
  { name: 'Healthcare', color: '#F59E0B', icon: 'heart' },
  { name: 'Utilities', color: '#6B7280', icon: 'zap' },
  { name: 'Housing', color: '#84CC16', icon: 'home' },
  { name: 'Education', color: '#06B6D4', icon: 'book' }
];

const sampleExpenses = [
  {
    title: 'Grocery Shopping',
    description: 'Weekly groceries from Walmart',
    amount: 85.50,
    category: null, // Will be set after category creation
    date: new Date('2024-01-15'),
    paymentMethod: 'credit_card',
    status: 'completed'
  },
  {
    title: 'Uber Ride',
    description: 'Ride to downtown',
    amount: 23.40,
    category: null,
    date: new Date('2024-01-15'),
    paymentMethod: 'digital_wallet',
    status: 'completed'
  },
  {
    title: 'Coffee Shop',
    description: 'Morning coffee and pastry',
    amount: 12.75,
    category: null,
    date: new Date('2024-01-14'),
    paymentMethod: 'cash',
    status: 'completed'
  },
  {
    title: 'Movie Tickets',
    description: 'Avengers movie with friends',
    amount: 32.00,
    category: null,
    date: new Date('2024-01-14'),
    paymentMethod: 'credit_card',
    status: 'completed'
  },
  {
    title: 'Gas Station',
    description: 'Fuel for the car',
    amount: 45.80,
    category: null,
    date: new Date('2024-01-13'),
    paymentMethod: 'debit_card',
    status: 'completed'
  }
];

async function seedData() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Find or create test user
    let user = await User.findOne({ email: 'dansu.jw@gmail.com' });
    if (!user) {
      console.log('❌ Test user not found. Please register first.');
      console.log('💡 Please register at http://localhost:3000/register first');
      return;
    }
    console.log('✅ Found test user:', user.email);

    // Clear existing categories and expenses for this user
    await Category.deleteMany({ user: user._id });
    await Expense.deleteMany({ user: user._id });
    console.log('✅ Cleared existing data');

    // Create categories
    const createdCategories = [];
    for (const catData of sampleCategories) {
      const category = new Category({
        user: user._id,
        ...catData
      });
      await category.save();
      createdCategories.push(category);
      console.log(`✅ Created category: ${category.name}`);
    }

    // Create expenses with proper category references
    for (let i = 0; i < sampleExpenses.length; i++) {
      const expenseData = sampleExpenses[i];
      const categoryIndex = i % createdCategories.length;
      
      const expense = new Expense({
        user: user._id,
        ...expenseData,
        category: createdCategories[categoryIndex]._id
      });
      
      await expense.save();
      console.log(`✅ Created expense: ${expense.title} - $${expense.amount}`);
    }

    console.log('🎉 Database seeded successfully!');
    console.log(`📊 Created ${createdCategories.length} categories`);
    console.log(`💰 Created ${sampleExpenses.length} expenses`);

  } catch (error) {
    console.error('❌ Error seeding data:', error);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Disconnected from MongoDB');
  }
}

// Run the seed function
seedData();
