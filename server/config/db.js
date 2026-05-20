import mongoose from 'mongoose';

export async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error('MONGODB_URI not set in environment');
    process.exit(1);
  }

  try {
    const conn = await mongoose.connect(uri, {
      // useNewUrlParser, useUnifiedTopology are defaults in modern mongoose
    });
    console.log(`MongoDB connected: ${conn.connection.host}`);
  } catch (error) {
    console.error('MongoDB connection error:', error.message || error);
    process.exit(1);
  }
}
