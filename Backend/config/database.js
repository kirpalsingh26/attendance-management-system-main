const mongoose = require('mongoose');

let isConnected = false;
let mongoServer = null;

const connectDB = async () => {
  // If already connected, return
  if (isConnected && mongoose.connection.readyState === 1) {
    console.log('✅ Using existing MongoDB connection');
    return;
  }

  try {
    // Set mongoose options
    mongoose.set('strictQuery', false);
    
    // Try to connect, quickly timeout if unavailable
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 2000,
      socketTimeoutMS: 45000,
      maxPoolSize: 10,
    });
    
    isConnected = true;
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.warn(`⚠️ Primary MongoDB Connection Error: ${error.message}`);
    console.log('🔄 Falling back to in-memory MongoDB server for development...');
    
    try {
      // Lazy load memory server
      const { MongoMemoryServer } = require('mongodb-memory-server');
      
      if (!mongoServer) {
        mongoServer = await MongoMemoryServer.create();
      }
      
      const uri = mongoServer.getUri();
      await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 5000,
      });
      
      isConnected = true;
      console.log(`✅ MongoDB Memory Server Connected for immediate use!`);
    } catch (memError) {
      console.error(`❌ Memory Server Failed: ${memError.message}`);
      isConnected = false;
    }
  }
};

module.exports = connectDB;
