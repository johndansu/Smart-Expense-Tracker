# FinWise Pro - Intelligent Financial Management 💰

FinWise Pro is your intelligent financial companion, offering AI-powered expense tracking, smart budgeting, and comprehensive financial insights. Built with modern technologies and a beautiful, intuitive interface.

## ✨ Features

### 🎯 Core Functionality

- **Expense Tracking**: Log and categorize expenses with detailed metadata
- **Budget Management**: Set budgets by category with smart alerts
- **Category Management**: Hierarchical categories with custom icons and colors
- **Financial Reports**: Comprehensive analytics and insights
- **Receipt Management**: OCR-powered receipt processing and storage

### 🤖 AI-Powered Features

- **Smart Categorization**: AI suggests categories based on expense descriptions
- **Fraud Detection**: Machine learning algorithms detect suspicious transactions
- **Spending Insights**: Personalized recommendations for better financial health
- **Predictive Analytics**: Forecast future expenses and budget needs

### 🎨 Modern UI/UX

- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile
- **Dark/Light Themes**: Customizable appearance preferences
- **Interactive Charts**: Beautiful data visualizations with Recharts
- **Smooth Animations**: Framer Motion powered transitions
- **Accessibility**: WCAG compliant design

### 🔒 Security & Privacy

- **JWT Authentication**: Secure token-based authentication
- **Password Security**: Bcrypt hashing with configurable rounds
- **Rate Limiting**: Protection against brute force attacks
- **Data Encryption**: Secure storage and transmission
- **Privacy Controls**: Granular user privacy settings

## 🚀 Tech Stack

### Frontend

- **React 18** - Modern React with hooks and concurrent features
- **TypeScript** - Type-safe development
- **Vite** - Fast build tool and dev server
- **Tailwind CSS** - Utility-first CSS framework
- **Framer Motion** - Animation library
- **Recharts** - Chart components
- **React Query** - Data fetching and caching
- **React Hook Form** - Form management

### Backend

- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB ODM
- **JWT** - Authentication tokens
- **Bcrypt** - Password hashing
- **Multer** - File upload handling
- **Sharp** - Image processing

### Development Tools

- **ESLint** - Code linting
- **Prettier** - Code formatting
- **Nodemon** - Development server
- **Concurrently** - Run multiple commands

## 📋 Prerequisites

Before running this application, make sure you have:

- **Node.js** (v16 or higher)
- **npm** or **yarn**
- **MongoDB** (local or cloud instance)
- **Git**

## 🛠️ Installation

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/smart-expense-tracker.git
cd smart-expense-tracker
```

### 2. Install Dependencies

```bash
# Install root dependencies
npm install

# Install client dependencies
cd client && npm install

# Install server dependencies
cd ../server && npm install

# Return to root
cd ..
```

### 3. Environment Configuration

```bash
# Copy environment example
cp server/env.example server/.env

# Edit the .env file with your configuration
nano server/.env
```

**Required Environment Variables:**

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database Configuration
MONGODB_URI=mongodb://localhost:27017/smart_expense_tracker

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-here
JWT_EXPIRE=7d

# OpenAI Configuration (for AI insights)
OPENAI_API_KEY=your-openai-api-key-here
```

### 4. Database Setup

```bash
# Start MongoDB (if running locally)
mongod

# Or use MongoDB Atlas (cloud)
# Update MONGODB_URI in .env file
```

### 5. Start the Application

```bash
# Development mode (runs both frontend and backend)
npm run dev

# Or run separately:
npm run server:dev    # Backend only
npm run client:dev    # Frontend only
```

## 🌐 Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **Health Check**: http://localhost:5000/api/health

## 📱 Usage

### Getting Started

1. **Register** a new account or **Login** with existing credentials
2. **Set up categories** for your expenses
3. **Add expenses** manually or upload receipts
4. **Set budgets** for different categories
5. **View reports** and insights

### Key Features

#### Expense Management

- Add expenses with detailed information
- Categorize automatically or manually
- Upload and process receipts
- Set recurring expenses
- Split expenses with others

#### Budget Tracking

- Set monthly/weekly budgets by category
- Receive alerts when approaching limits
- Track spending patterns
- Rollover unused budget amounts

#### Smart Insights

- AI-powered category suggestions
- Spending pattern analysis
- Fraud detection alerts
- Optimization recommendations

## 🔧 API Endpoints

### Authentication

- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/verify-email` - Email verification
- `POST /api/auth/forgot-password` - Password reset request
- `POST /api/auth/reset-password` - Password reset
- `GET /api/auth/me` - Get user profile
- `PUT /api/auth/profile` - Update profile
- `POST /api/auth/change-password` - Change password
- `POST /api/auth/logout` - User logout

### Expenses

- `GET /api/expenses` - Get user expenses
- `POST /api/expenses` - Create new expense
- `GET /api/expenses/:id` - Get expense details
- `PUT /api/expenses/:id` - Update expense
- `DELETE /api/expenses/:id` - Delete expense

### Categories

- `GET /api/categories` - Get user categories
- `POST /api/categories` - Create new category
- `PUT /api/categories/:id` - Update category
- `DELETE /api/categories/:id` - Delete category

### Budget

- `GET /api/budget` - Get budget information
- `POST /api/budget` - Set budget
- `PUT /api/budget/:id` - Update budget

### Reports

- `GET /api/reports/summary` - Get spending summary
- `GET /api/reports/trends` - Get spending trends
- `GET /api/reports/categories` - Get category breakdown

## 🧪 Testing

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run specific test suites
npm test -- --grep "auth"
```

## 📦 Building for Production

```bash
# Build frontend
npm run build

# Start production server
npm start
```

## 🚀 Deployment

### Frontend (Vercel/Netlify)

```bash
# Build the project
npm run build

# Deploy the dist folder
```

### Backend (Heroku/DigitalOcean)

```bash
# Set environment variables
# Deploy to your preferred platform
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Icons**: [Lucide React](https://lucide.dev/)
- **Charts**: [Recharts](https://recharts.org/)
- **Animations**: [Framer Motion](https://www.framer.com/motion/)
- **UI Components**: [Tailwind CSS](https://tailwindcss.com/)

## 📞 Support

- **Issues**: [GitHub Issues](https://github.com/yourusername/smart-expense-tracker/issues)
- **Discussions**: [GitHub Discussions](https://github.com/yourusername/smart-expense-tracker/discussions)
- **Email**: support@smartexpensetracker.com

## 🔮 Roadmap

### Phase 1 (Current)

- ✅ Core expense tracking
- ✅ User authentication
- ✅ Basic reporting
- ✅ Category management

### Phase 2 (Next)

- 🔄 AI-powered insights
- 🔄 Receipt OCR
- 🔄 Mobile app
- 🔄 Advanced analytics

### Phase 3 (Future)

- 📋 Investment tracking
- 📋 Tax preparation
- 📋 Multi-currency support
- 📋 Team/family accounts

---

**Made with ❤️ by the Smart Expense Tracker Team**
