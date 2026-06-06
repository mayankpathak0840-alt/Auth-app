const mongoose = require('mongoose');

// Connects to MongoDB using Mongoose.
// Expects process.env.MONGO_URI to be defined.
async function connectDB() {
  const mongoUri = process.env.MONGO_URI;
  if (!mongoUri) {
    throw new Error('MONGO_URI environment variable is not set');
  }

  try {
    // Prevent recompilation issues in dev environments
    if (mongoose.connection.readyState === 1) {
      return mongoose.connection;
    }

    mongoose.set('strictQuery', true);

    await mongoose.connect(mongoUri);
    return mongoose.connection;
  } catch (err) {
    // Provide a clearer error message while preserving original error.
    throw new Error(`MongoDB connection failed: ${err.message}`);
  }
}

module.exports = { connectDB };

