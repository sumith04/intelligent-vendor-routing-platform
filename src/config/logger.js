import winston from 'winston';
import { env } from './env.js';

// Define log levels compatible with Winston standards
const levels = {
  error: 0,
  warn: 1,
  info: 2,
  http: 3,
  debug: 4,
};

// Define colors corresponding to each level
const colors = {
  error: 'red',
  warn: 'yellow',
  info: 'green',
  http: 'magenta',
  debug: 'cyan',
};

winston.addColors(colors);

// Configure the winston log format
const format = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss:ms' }),
  winston.format.printf(
    (info) => `[${info.timestamp}] [${info.level.toUpperCase()}]: ${info.message}`
  )
);

// Define console format with colors
const consoleFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss:ms' }),
  winston.format.colorize({ all: true }),
  winston.format.printf(
    (info) => `[${info.timestamp}] [${info.level}]: ${info.message}`
  )
);

// Define transports (targets) for log output
const transports = [
  // Output logs to the system console
  new winston.transports.Console({
    format: consoleFormat,
  }),
  // Output error logs to separate file
  new winston.transports.File({
    filename: 'src/logs/error.log',
    level: 'error',
    format: winston.format.combine(
      winston.format.uncolorize(),
      format
    )
  }),
  // Output combined logs to a file
  new winston.transports.File({
    filename: 'src/logs/combined.log',
    format: winston.format.combine(
      winston.format.uncolorize(),
      format
    )
  }),
];

// Instantiate and configure logger instance
export const logger = winston.createLogger({
  level: env.logLevel || 'info',
  levels,
  transports,
});
