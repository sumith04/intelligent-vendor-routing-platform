import morgan from 'morgan';
import { logger } from '../config/logger.js';
import { env } from '../config/env.js';

// Redirect morgan streams to winston log levels
const stream = {
  write: (message) => logger.http(message.trim()),
};

// Skip logging HTTP requests when running unit tests
const skip = () => {
  return env.env === 'test';
};

// Define standard formatting for requests
const morganFormat = ':remote-addr - :method :url :status :res[content-length] - :response-time ms';

// Instantiate the Morgan middleware
export const requestLogger = morgan(morganFormat, { stream, skip });
export default requestLogger;
