const { MongoClient } = require('mongodb');
require('dotenv').config();

async function testConnection() {
  const uri = process.env.MONGODB_URI;
  console.log('🔄 Testing MongoDB connection...');
  console.log('URI:', uri ? uri.replace(/\/\/.*:.*@/, '//***:***@') : 'Not found');
  
  try {
    const client = new MongoClient(uri, {
      serverSelectionTimeoutMS: 10000, // 10 seconds
      connectTimeoutMS: 10000,
    });
    
    console.log('🔗 Attempting to connect...');
    await client.connect();
    
    console.log('🏓 Testing ping...');
    await client.db('admin').admin().ping();
    
    console.log('✅ MongoDB connection successful!');
    
    const db = client.db(process.env.DATABASE_NAME);
    console.log('📁 Database name:', process.env.DATABASE_NAME);
    
    // Test collections
    const collections = await db.listCollections().toArray();
    console.log('📊 Existing collections:', collections.map(c => c.name));
    
    await client.close();
    console.log('🔐 Connection closed');
    
  } catch (error) {
    console.error('❌ Connection failed:', error.message);
    
    // Additional debugging
    if (error.message.includes('ETIMEDOUT')) {
      console.log('💡 This looks like a network connectivity issue.');
      console.log('💡 Please check:');
      console.log('   - Your internet connection');
      console.log('   - MongoDB Atlas whitelist (add 0.0.0.0/0 for testing)');
      console.log('   - Corporate firewall settings');
    }
    
    if (error.message.includes('authentication')) {
      console.log('💡 This looks like an authentication issue.');
      console.log('💡 Please verify your username and password in MongoDB Atlas.');
    }
  }
}

testConnection();