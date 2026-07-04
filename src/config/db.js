import mongoose from 'mongoose';
import { env } from './env.js';
import { logger } from './logger.js';

/**
 * Establish a connection to MongoDB and configure connection monitoring event listeners.
 */
export const connectDB = async () => {
  const options = {
    autoIndex: true, // Build indexes in background
  };

  logger.info('Initializing MongoDB connection...');

  // Setup connection event listeners
  mongoose.connection.on('connected', () => {
    logger.info('MongoDB database connection established successfully.');
  });

  mongoose.connection.on('error', (err) => {
    logger.error(`MongoDB database connection error: ${err.message}`);
  });

  mongoose.connection.on('disconnected', () => {
    logger.warn('MongoDB database connection disconnected.');
  });

  try {
    await mongoose.connect(env.mongoUri, options);
  } catch (error) {
    logger.error(`Failed to connect to MongoDB initially: ${error.message}`);
    process.exit(1);
  }
};

export default connectDB;
