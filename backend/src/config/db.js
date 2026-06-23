import mongoose from 'mongoose';
import config from './env.js';
import logger from '../utils/logger.js';

mongoose.set('strictQuery', true);

/**
 * Connect to MongoDB Atlas. Retries are delegated to the driver's
 * built-in reconnection; here we fail fast on the initial connection.
 */
export const connectDB = async () => {
  try {
    const conn = await mongoose.connect(config.mongoUri, {
      // Build indexes automatically. The dataset is small, so the startup cost
      // is negligible and it guarantees unique constraints exist in production.
      autoIndex: true,
      serverSelectionTimeoutMS: 10000,
    });
    logger.info(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
    return conn;
  } catch (err) {
    logger.error(`MongoDB connection error: ${err.message}`);
    throw err;
  }
};

export const disconnectDB = async () => {
  await mongoose.connection.close();
  logger.info('MongoDB disconnected');
};

export default connectDB;
