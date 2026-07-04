import app from './app.js';
import { env } from './config/env.js';
import { logger } from './config/logger.js';
import connectDB from './config/db.js';

let server;

/**
 * Initialize backing systems, establish databases, and boot HTTP server.
 */
const startServer = async () => {
  try {
    // 1. Establish database connection
    await connectDB();

    // 2. Start Express app server listener
    server = app.listen(env.port, () => {
      logger.info(`================================================================`);
      logger.info(`  Server running in [${env.env.toUpperCase()}] mode on port ${env.port}`);
      logger.info(`  API Health endpoint: http://localhost:${env.port}/health`);
      logger.info(`  API V1 Health endpoint: http://localhost:${env.port}/api/v1/health`);
      logger.info(`  API documentation: http://localhost:${env.port}/api-docs`);
      logger.info(`================================================================`);
    });
  } catch (error) {
    logger.error(`Fatal boot error starting server: ${error.message}`);
    process.exit(1);
  }
};

/**
 * Handles graceful resource cleanup and process shutdown.
 */
const handleGracefulShutdown = (signal) => {
  logger.info(`Received shutdown signal [${signal}]. Starting graceful shutdown...`);
  
  if (server) {
    server.close(() => {
      logger.info('HTTP Server closed.');
      process.exit(0);
    });
  } else {
    process.exit(0);
  }
};

// Monitor Process Signals
process.on('SIGTERM', () => handleGracefulShutdown('SIGTERM'));
process.on('SIGINT', () => handleGracefulShutdown('SIGINT'));

// Catch Unhandled Runtime Errors
process.on('uncaughtException', (error) => {
  logger.error(`CRITICAL: Uncaught Exception thrown: ${error.message}`);
  if (error.stack) {
    logger.error(error.stack);
  }
  // Hard crash system safely
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  logger.error(`CRITICAL: Unhandled Promise Rejection at:`, promise);
  logger.error(`Reason: ${reason}`);
  // Hard crash system safely
  process.exit(1);
});

startServer();
export default server;
