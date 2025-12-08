const express = require('express');
const cors = require('cors');
const { MongoClient } = require('mongodb');
const crypto = require('crypto');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

// MongoDB connection
let db;
let client;

async function connectToDatabase() {
  try {
    const uri = process.env.MONGODB_URI;
    
    // Enhanced MongoDB connection options to handle SSL/TLS issues
    const options = {
      serverSelectionTimeoutMS: 30000, // 30 seconds
      socketTimeoutMS: 45000, // 45 seconds
      family: 4, // Use IPv4, skip trying IPv6
      maxPoolSize: 10, // Maintain up to 10 socket connections
      serverApi: {
        version: '1',
        strict: true,
        deprecationErrors: true,
      },
      // SSL/TLS Configuration - Standard settings
      tls: true,
      authSource: 'admin',
      retryWrites: true,
      retryReads: true,
      readPreference: 'primary',
      maxIdleTimeMS: 30000,
    };
    
    console.log('🔄 Connecting to MongoDB Atlas...');
    console.log(`📍 Database: ${process.env.DATABASE_NAME}`);
    
    client = new MongoClient(uri, options);
    
    // Connect with timeout
    await Promise.race([
      client.connect(),
      new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Connection timeout after 30 seconds')), 30000)
      )
    ]);
    
    // Test the connection with a ping
    console.log('🏓 Testing database connection...');
    await client.db('admin').admin().ping();
    
    db = client.db(process.env.DATABASE_NAME);
    
    // Test collection access
    await db.listCollections().toArray();
    
    console.log('✅ Successfully connected to MongoDB Atlas');
    console.log(`📊 Database: ${process.env.DATABASE_NAME}`);
    console.log('🔐 SSL/TLS connection established');
    
    return true;
  } catch (error) {
    console.error('❌ Error connecting to MongoDB:', error.message);
    
    // Provide specific error guidance
    if (error.message.includes('SSL') || error.message.includes('TLS') || error.message.includes('ssl3_read_bytes')) {
      console.error('🔧 SSL/TLS Error detected - Trying alternative connection method...');
      return await connectWithAlternativeSSL();
    }
    
    if (error.message.includes('timeout')) {
      console.error('⏰ Connection timeout - Check network connectivity');
    }
    
    if (error.message.includes('authentication')) {
      console.error('🔑 Authentication failed - Check credentials');
    }
    
    return false;
  }
}

// Alternative connection method for SSL issues
async function connectWithAlternativeSSL() {
  try {
    const uri = process.env.MONGODB_URI;
    
    console.log('🔄 Attempting connection with relaxed SSL options...');
    
    const alternativeOptions = {
      serverSelectionTimeoutMS: 30000,
      socketTimeoutMS: 45000,
      family: 4,
      maxPoolSize: 10,
      // More permissive SSL settings (fixed conflicting options)
      tls: true,
      tlsAllowInvalidCertificates: true, // Allow self-signed certificates
      tlsAllowInvalidHostnames: true,    // Allow hostname mismatches
      authSource: 'admin',
      retryWrites: true,
      retryReads: true,
    };
    
    if (client) {
      await client.close();
    }
    
    client = new MongoClient(uri, alternativeOptions);
    await client.connect();
    await client.db('admin').admin().ping();
    
    db = client.db(process.env.DATABASE_NAME);
    await db.listCollections().toArray();
    
    console.log('✅ Connected with alternative SSL configuration');
    console.log('⚠️  Using relaxed SSL settings - suitable for development');
    
    return true;
  } catch (error) {
    console.error('❌ Alternative connection also failed:', error.message);
    console.log('🔧 Trying minimal connection options as final attempt...');
    return await connectWithMinimalOptions();
  }
}

// Final fallback with minimal options
async function connectWithMinimalOptions() {
  try {
    const uri = process.env.MONGODB_URI;
    
    console.log('🔄 Attempting connection with minimal options...');
    
    // Minimal connection options
    const minimalOptions = {
      serverSelectionTimeoutMS: 30000,
      socketTimeoutMS: 45000,
    };
    
    if (client) {
      await client.close();
    }
    
    client = new MongoClient(uri, minimalOptions);
    await client.connect();
    await client.db('admin').admin().ping();
    
    db = client.db(process.env.DATABASE_NAME);
    await db.listCollections().toArray();
    
    console.log('✅ Connected with minimal configuration');
    console.log('⚠️  Using basic connection settings');
    
    return true;
  } catch (error) {
    console.error('❌ All connection attempts failed:', error.message);
    
    // Provide troubleshooting guidance
    console.error('\n🔧 TROUBLESHOOTING STEPS:');
    console.error('   1. Check if your IP address is whitelisted in MongoDB Atlas');
    console.error('   2. Verify your connection string and credentials');
    console.error('   3. Try connecting from MongoDB Compass with the same connection string');
    console.error('   4. Check if your network/firewall blocks MongoDB ports');
    console.error('   5. Consider updating Node.js or MongoDB driver versions');
    
    return false;
  }
}

// Middleware
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true
}));
app.use(express.json());

// Health check endpoint
app.get('/api/health', async (req, res) => {
  try {
    const isConnected = db ? true : false;
    res.json({
      status: 'OK',
      timestamp: new Date().toISOString(),
      database: isConnected ? 'Connected' : 'Disconnected',
      environment: process.env.NODE_ENV || 'development'
    });
  } catch (error) {
    res.status(500).json({
      status: 'ERROR',
      message: 'Health check failed',
      error: error.message
    });
  }
});

// Users endpoints
app.get('/api/users', async (req, res) => {
  try {
    console.log('\n👥 USER DATA REQUESTED:');
    console.log(`   Request Time: ${new Date().toISOString()}`);
    
    const users = await db.collection('users').find({}).toArray();
    
    console.log(`   Total Users: ${users.length}`);
    
    if (users.length > 0) {
      const recentUsers = users
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 3);
      
      console.log('   Recent Users:');
      recentUsers.forEach((user, index) => {
        console.log(`     ${index + 1}. ${user.username} (ID: ${user.userid})`);
      });
      
      if (users.length > 3) {
        console.log(`     ... and ${users.length - 3} more users`);
      }
    }
    
    res.json(users);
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
    const existingUser = await db.collection('users').findOne({
      $or: [{ username }, { userid }]
    });
    
    if (existingUser) {
      console.log('\n⚠️ USER CREATION BLOCKED:');
      console.log(`   Reason: Username or userid already exists`);
      console.log(`   Attempted Username: ${username}`);
      console.log(`   Attempted User ID: ${userid}`);
      return res.status(400).json({ message: 'Username or userid already exists' });
    }

    const newUser = {
      username,
      userid,
      password, // In real app, this should be hashed
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const result = await db.collection('users').insertOne(newUser);
    
    // Log user creation to terminal
    console.log('\n👤 USER CREATED IN MONGODB:');
    console.log(`   Username: ${username}`);
    console.log(`   User ID: ${userid}`);
    console.log(`   Password: ${'*'.repeat(password.length)} (hidden)`);
    console.log(`   MongoDB ID: ${result.insertedId}`);
    console.log(`   Timestamp: ${new Date().toISOString()}`);
    
    // Get updated count
    const totalUsers = await db.collection('users').countDocuments();
    console.log(`   Total Users in MongoDB: ${totalUsers}`);
    
    // Return without password for security
    const { password: _, ...userResponse } = { ...newUser, _id: result.insertedId };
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
    console.log(`   Request Time: ${new Date().toISOString()}`);
    
    const products = await db.collection('products').find({}).toArray();
    
    console.log(`   Total Products: ${products.length}`);
    
    if (products.length > 0) {
      const totalValue = products.reduce((sum, product) => sum + product.price, 0);
      const avgPrice = totalValue / products.length;
      
      console.log('   Product Summary:');
      console.log(`     Total Inventory Value: $${totalValue.toFixed(2)}`);
      console.log(`     Average Price: $${avgPrice.toFixed(2)}`);
      
      const recentProducts = products
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 3);
      
      console.log('   Recent Products:');
      recentProducts.forEach((product, index) => {
        console.log(`     ${index + 1}. ${product.productname} - $${product.price}`);
      });
    }
    
    res.json(products);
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
      productname,
      price: parseFloat(price),
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const result = await db.collection('products').insertOne(newProduct);
    
    // Log product creation to terminal
    console.log('\n🛍️ PRODUCT CREATED IN MONGODB:');
    console.log(`   Product Name: ${productname}`);
    console.log(`   Price: $${parseFloat(price).toFixed(2)}`);
    console.log(`   MongoDB ID: ${result.insertedId}`);
    console.log(`   Timestamp: ${new Date().toISOString()}`);
    
    // Get updated count
    const totalProducts = await db.collection('products').countDocuments();
    console.log(`   Total Products in MongoDB: ${totalProducts}`);
    
    res.status(201).json({ ...newProduct, _id: result.insertedId });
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
    console.log('\n💳 PAYMENT DATA REQUESTED:');
    console.log(`   Request Time: ${new Date().toISOString()}`);
    
    const payments = await db.collection('payments').find({}).toArray();
    
    console.log(`   Total Payments: ${payments.length}`);
    
    if (payments.length > 0) {
      const statusCounts = payments.reduce((acc, payment) => {
        acc[payment.status] = (acc[payment.status] || 0) + 1;
        return acc;
      }, {});
      
      console.log('   Payment Status Summary:');
      Object.entries(statusCounts).forEach(([status, count]) => {
        console.log(`     ${status.toUpperCase()}: ${count}`);
      });
      
      const totalAmount = payments.reduce((sum, payment) => {
        return sum + (payment.amount || 0);
      }, 0);
      
      if (totalAmount > 0) {
        console.log(`   Total Payment Amount: $${totalAmount.toFixed(2)}`);
      }
    }
    
    res.json(payments);
  } catch (error) {
    console.error('\n❌ PAYMENT RETRIEVAL FAILED:');
    console.error(`   Error: ${error.message}`);
    console.error(`   Timestamp: ${new Date().toISOString()}`);
    res.status(500).json({ message: 'Failed to fetch payments', error: error.message });
  }
});

// Endpoint to create a Razorpay order
app.post('/api/create-order', async (req, res) => {
  const { amount } = req.body; // amount expected in major currency unit (e.g., 10.99 for INR 10.99)

  if (amount === undefined || amount === null) {
    return res.status(400).json({ message: 'Amount is required' });
  }

  try {
    const numericAmount = Number(amount);
    if (Number.isNaN(numericAmount)) {
      return res.status(400).json({ message: 'Amount must be a number' });
    }

    // Ensure Razorpay is initialized with your keys
    const Razorpay = require('razorpay');
    const razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_RLI4n4XubKXCLx',
      key_secret: process.env.RAZORPAY_KEY_SECRET || 'QnnCIEqmoiw6UTObiyyeCTfa',
    });

    // Convert to smallest currency unit (paise) and round to nearest integer
    const amountInPaise = Math.round(numericAmount * 100);

    const options = {
      amount: amountInPaise, // amount in the smallest currency unit
      currency: "INR",
      receipt: `receipt_order_${Date.now()}`, // Unique receipt ID
      payment_capture: '1' // Automatically capture the payment
    };

    const order = await razorpay.orders.create(options);
    res.json(order);
  } catch (error) {
    console.error('Error creating Razorpay order:', error);
    res.status(500).json({ message: 'Failed to create order', error: error.message });
  }
});

// Endpoint to verify Razorpay payment signature
app.post('/api/payments/verify', async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, orderData } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ message: 'Missing payment verification parameters' });
    }

    const secret = process.env.RAZORPAY_KEY_SECRET;
    if (!secret) {
      console.error('RAZORPAY_KEY_SECRET not configured on server');
      return res.status(500).json({ message: 'Payment verification not configured' });
    }

    const generated_signature = crypto
      .createHmac('sha256', secret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    if (generated_signature === razorpay_signature) {
      // Optionally persist verified order/payment to DB
      try {
        const record = {
          orderId: razorpay_order_id,
          paymentId: razorpay_payment_id,
          signature: razorpay_signature,
          orderData: orderData || null,
          status: 'verified',
          createdAt: new Date()
        };
        if (db) await db.collection('payments').insertOne(record);
      } catch (e) {
        console.error('Failed to persist verified payment:', e.message);
      }

      return res.json({ verified: true });
    }

    return res.status(400).json({ verified: false, message: 'Signature mismatch' });
  } catch (error) {
    console.error('Payment verification error:', error);
    return res.status(500).json({ message: 'Verification failed', error: error.message });
  }
});

app.post('/api/payments', async (req, res) => {
  try {
    const { paymentId, paymentType, currency, status, amount, userId } = req.body;
    
    if (!paymentId || !paymentType || !currency || !status) {
      return res.status(400).json({ message: 'PaymentId, paymentType, currency, and status are required' });
    }

    // Check if payment ID already exists
    const existingPayment = await db.collection('payments').findOne({ paymentId });
    if (existingPayment) {
      console.log('\n⚠️ PAYMENT CREATION BLOCKED:');
      console.log(`   Reason: Payment ID already exists`);
      console.log(`   Payment ID: ${paymentId}`);
      return res.status(400).json({ message: 'Payment ID already exists' });
    }

    const newPayment = {
      paymentId,
      paymentType,
      currency,
      status,
      amount: amount ? parseFloat(amount) : undefined,
      userId,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const result = await db.collection('payments').insertOne(newPayment);
    
    // Log payment status to terminal
    console.log('\n💳 PAYMENT STATUS UPDATE IN MONGODB:');
    console.log(`   Payment ID: ${paymentId}`);
    console.log(`   Type: ${paymentType}`);
    console.log(`   Status: ${status.toUpperCase()}`);
    console.log(`   Amount: ${amount ? `${amount} ${currency}` : 'Not specified'}`);
    console.log(`   User ID: ${userId || 'Not specified'}`);
    console.log(`   MongoDB ID: ${result.insertedId}`);
    console.log(`   Timestamp: ${new Date().toISOString()}`);
    
    // Get updated count
    const totalPayments = await db.collection('payments').countDocuments();
    console.log(`   Total Payments in MongoDB: ${totalPayments}`);
    
    res.status(201).json({ ...newPayment, _id: result.insertedId });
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
async function startServer() {
  try {
    const connected = await connectToDatabase();
    if (!connected) {
      console.error('Failed to connect to database. Exiting...');
      process.exit(1);
    }

    app.listen(PORT, () => {
      console.log(`🚀 CaptureX Backend Server running on port ${PORT}`);
      console.log(`📱 Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`🔗 Health check: http://localhost:${PORT}/api/health`);
      console.log(`📊 API endpoints available:`);
      console.log(`   GET/POST /api/users`);
      console.log(`   GET/POST /api/products`);
      console.log(`   GET/POST /api/payments`);
      console.log(`📈 Real-time MongoDB Monitoring: ENABLED`);
      console.log(`   ✓ User activity logging active`);
      console.log(`   ✓ Product management logging active`);
      console.log(`   ✓ Payment status logging active`);
      console.log(`   ✓ Error tracking and timestamps enabled`);
      console.log(`🗄️  Connected to MongoDB Atlas: ${process.env.DATABASE_NAME}`);
      console.log(`🌐 Frontend should connect successfully now at: http://localhost:5173/api-test`);
      console.log(`\n👀 Watching for all MongoDB activities...`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n🛑 Shutting down server...');
  if (client) {
    await client.close();
    console.log('📦 Database connection closed');
  }
  process.exit(0);
});

startServer();
