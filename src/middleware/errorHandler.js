import { logger } from '../config/logger.js';
import { env } from '../config/env.js';
import ApiError from '../utils/apiError.js';
import { sendError } from '../utils/responseHelper.js';

/**
 * Express middleware to capture all thrown/passed errors and respond with a standardized structure.
 */
export const errorHandler = (err, req, res, next) => {
  let { statusCode, message, errors, isOperational } = err;

  // Normalize standard JS/Node errors to custom ApiError
  if (!(err instanceof ApiError)) {
    statusCode = err.statusCode || 500;
    message = err.message || 'Internal Server Error';
    isOperational = false;
    errors = err.errors || null;
  }

  // Format log message with stack if available
  const logMessage = `${req.method} ${req.originalUrl} - Status: ${statusCode} - ${message}${
    err.stack ? `\nStack Trace:\n${err.stack}` : ''
  }`;

  // Log error using Winston
  if (statusCode >= 500) {
    logger.error(logMessage);
  } else {
    logger.warn(logMessage);
  }

  // Securely mask raw application details in production environments
  if (env.env === 'production' && !isOperational && statusCode === 500) {
    message = 'Internal Server Error';
    errors = null;
  }

  return sendError(res, message, statusCode, errors);
};

export default errorHandler;
