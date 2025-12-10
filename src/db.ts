import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

export async function connectDB(uri?: string) {
  const mongoUri = uri || process.env.MONGO_URI || 'mongodb://localhost:27017/mylistdb';
  await mongoose.connect(mongoUri);
  console.log('Connected to MongoDB');
}
