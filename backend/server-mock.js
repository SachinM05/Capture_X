const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

// Mock database - in-memory storage for testing
let mockDatabase = {
  users: [],
  products: [],
  payments: []
};

// Middleware
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true
}));
app.use(express.json());

// Helper functions for mock database
function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// Health check endpoint
app.get('/api/health', async (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    database: 'Mock Database (MongoDB connection pending)',
    environment: process.env.NODE_ENV || 'development',
    collections: {
      users: mockDatabase.users.length,
      products: mockDatabase.products.length,
      payments: mockDatabase.payments.length
    }
  });
});

// Users endpoints
app.get('/api/users', async (req, res) => {
  try {
    console.log('\n👥 USER DATA REQUESTED:');
    console.log(`   Total Users: ${mockDatabase.users.length}`);
    console.log(`   Request Time: ${new Date().toISOString()}`);
    
    if (mockDatabase.users.length > 0) {
      const recentUsers = mockDatabase.users
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 3);
      
      console.log('   Recent Users:');
      recentUsers.forEach((user, index) => {
        console.log(`     ${index + 1}. ${user.username} (ID: ${user.userid})`);
      });
      
      if (mockDatabase.users.length > 3) {
        console.log(`     ... and ${mockDatabase.users.length - 3} more users`);
      }
    }
    
    res.json(mockDatabase.users);
  } catch (error) {
    console.error('\n❌ USER RETRIEVAL FAILED:');
    console.error(`   Error: ${error.message}`);
    console.error(`   Timestamp: ${new Date().toISOString()}`);
    res.status(500).json({ message: 'Failed to fetch users', error: error.message });
  }
});

app.post('/api/users', async (req, res) => {
  try {
    const { username, userid, password } = req.body;
    
    if (!username || !userid || !password) {
      return res.status(400).json({ message: 'Username, userid, and password are required' });
    }

    // Check if user already exists
    const existingUser = mockDatabase.users.find(u => u.username === username || u.userid === userid);
    if (existingUser) {
      return res.status(400).json({ message: 'Username or userid already exists' });
    }

    const newUser = {
      _id: generateId(),
      username,
      userid,
      password, // In real app, this should be hashed
      createdAt: new Date(),
      updatedAt: new Date()
    };

    mockDatabase.users.push(newUser);
    
    // Log user creation to terminal
    console.log('\n👤 USER CREATED:');
    console.log(`   Username: ${username}`);
    console.log(`   User ID: ${userid}`);
    console.log(`   Password: ${'*'.repeat(password.length)} (hidden)`);
    console.log(`   Timestamp: ${new Date().toISOString()}`);
    console.log(`   Total Users in DB: ${mockDatabase.users.length}`);
    
    // Return without password
    const { password: _, ...userResponse } = newUser;
    res.status(201).json(userResponse);
  } catch (error) {
    console.error('\n❌ USER CREATION FAILED:');
    console.error(`   Error: ${error.message}`);
    console.error(`   Timestamp: ${new Date().toISOString()}`);
    res.status(500).json({ message: 'Failed to create user', error: error.message });
  }
});

// Products endpoints
app.get('/api/products', async (req, res) => {
  try {
    console.log('\n📦 PRODUCT DATA REQUESTED:');
    console.log(`   Total Products: ${mockDatabase.products.length}`);
    console.log(`   Request Time: ${new Date().toISOString()}`);
    
    if (mockDatabase.products.length > 0) {
      const totalValue = mockDatabase.products.reduce((sum, product) => sum + product.price, 0);
      const avgPrice = totalValue / mockDatabase.products.length;
      
      console.log('   Product Summary:');
      console.log(`     Total Inventory Value: $${totalValue.toFixed(2)}`);
      console.log(`     Average Price: $${avgPrice.toFixed(2)}`);
      
      const recentProducts = mockDatabase.products
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 3);
      
      console.log('   Recent Products:');
      recentProducts.forEach((product, index) => {
        console.log(`     ${index + 1}. ${product.productname} - $${product.price}`);
      });
    }
    
    res.json(mockDatabase.products);
  } catch (error) {
    console.error('\n❌ PRODUCT RETRIEVAL FAILED:');
    console.error(`   Error: ${error.message}`);
    console.error(`   Timestamp: ${new Date().toISOString()}`);
    res.status(500).json({ message: 'Failed to fetch products', error: error.message });
  }
});

app.post('/api/products', async (req, res) => {
  try {
    const { productname, price } = req.body;
    
    if (!productname || price === undefined) {
      return res.status(400).json({ message: 'Product name and price are required' });
    }

    const newProduct = {
      _id: generateId(),
      productname,
      price: parseFloat(price),
      createdAt: new Date(),
      updatedAt: new Date()
    };

    mockDatabase.products.push(newProduct);
    
    // Log product creation to terminal
    console.log('\n🛍️ PRODUCT CREATED:');
    console.log(`   Product Name: ${productname}`);
    console.log(`   Price: $${parseFloat(price).toFixed(2)}`);
    console.log(`   Product ID: ${newProduct._id}`);
    console.log(`   Timestamp: ${new Date().toISOString()}`);
    console.log(`   Total Products in DB: ${mockDatabase.products.length}`);
    
    res.status(201).json(newProduct);
  } catch (error) {
    console.error('\n❌ PRODUCT CREATION FAILED:');
    console.error(`   Error: ${error.message}`);
    console.error(`   Timestamp: ${new Date().toISOString()}`);
    res.status(500).json({ message: 'Failed to create product', error: error.message });
  }
});

// Payments endpoints
app.get('/api/payments', async (req, res) => {
  try {
    console.log('\n📊 PAYMENT DATA REQUESTED:');
    console.log(`   Total Payments: ${mockDatabase.payments.length}`);
    console.log(`   Request Time: ${new Date().toISOString()}`);
    
    if (mockDatabase.payments.length > 0) {
      const statusCounts = mockDatabase.payments.reduce((acc, payment) => {
        acc[payment.status] = (acc[payment.status] || 0) + 1;
        return acc;
      }, {});
      
      console.log('   Payment Status Summary:');
      Object.entries(statusCounts).forEach(([status, count]) => {
        console.log(`     ${status.toUpperCase()}: ${count}`);
      });
    }
    
    res.json(mockDatabase.payments);
  } catch (error) {
    console.error('\n❌ PAYMENT RETRIEVAL FAILED:');
    console.error(`   Error: ${error.message}`);
    console.error(`   Timestamp: ${new Date().toISOString()}`);
    res.status(500).json({ message: 'Failed to fetch payments', error: error.message });
  }
});

app.post('/api/payments', async (req, res) => {
  try {
    const { paymentId, paymentType, currency, status, amount, userId } = req.body;
    
    if (!paymentId || !paymentType || !currency || !status) {
      return res.status(400).json({ message: 'PaymentId, paymentType, currency, and status are required' });
    }

    // Check if payment ID already exists
    const existingPayment = mockDatabase.payments.find(p => p.paymentId === paymentId);
    if (existingPayment) {
      return res.status(400).json({ message: 'Payment ID already exists' });
    }

    const newPayment = {
      _id: generateId(),
      paymentId,
      paymentType,
      currency,
      status,
      amount: amount ? parseFloat(amount) : undefined,
      userId,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    mockDatabase.payments.push(newPayment);
    
    // Log payment status to terminal
    console.log('\n💳 PAYMENT STATUS UPDATE:');
    console.log(`   Payment ID: ${paymentId}`);
    console.log(`   Type: ${paymentType}`);
    console.log(`   Status: ${status.toUpperCase()}`);
    console.log(`   Amount: ${amount ? `${amount} ${currency}` : 'Not specified'}`);
    console.log(`   User ID: ${userId || 'Not specified'}`);
    console.log(`   Timestamp: ${new Date().toISOString()}`);
    console.log(`   Total Payments in DB: ${mockDatabase.payments.length}`);
    
    res.status(201).json(newPayment);
  } catch (error) {
    console.error('\n❌ PAYMENT CREATION FAILED:');
    console.error(`   Error: ${error.message}`);
    console.error(`   Timestamp: ${new Date().toISOString()}`);
    res.status(500).json({ message: 'Failed to create payment', error: error.message });
  }
});

// Error handling
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({ message: 'Internal server error' });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 CaptureX Backend Server running on port ${PORT}`);
  console.log(`📱 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🔗 Health check: http://localhost:${PORT}/api/health`);
  console.log(`📊 API endpoints available:`);
  console.log(`   GET/POST /api/users`);
  console.log(`   GET/POST /api/products`);
  console.log(`   GET/POST /api/payments`);
  console.log(`� Real-time Monitoring: ENABLED`);
  console.log(`   ✓ User activity logging active`);
  console.log(`   ✓ Product management logging active`);
  console.log(`   ✓ Payment status logging active`);
  console.log(`   ✓ Error tracking and timestamps enabled`);
  console.log(`⚠️  Using mock database - MongoDB connection will be restored once SSL issues are resolved`);
  console.log(`🌐 Frontend should connect successfully now at: http://localhost:5173/api-test`);
  console.log(`\n👀 Watching for all API activities...`);
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n🛑 Shutting down server...');
  console.log(`📊 Final stats: ${mockDatabase.users.length} users, ${mockDatabase.products.length} products, ${mockDatabase.payments.length} payments`);
  process.exit(0);
});