/**
 * Custom Error class to represent HTTP and operational errors throughout the application lifecycle.
 */
export class ApiError extends Error {
  /**
   * @param {number} statusCode - HTTP status code (e.g. 400, 401, 404, 500)
   * @param {string} message - Specific error description
   * @param {Array} [errors=[]] - Array detailing sub-errors (e.g., validation messages)
   * @param {boolean} [isOperational=true] - Indicates if the error is known/operational or a crash
   * @param {string} [stack=''] - Custom error stack trace if available
   */
  constructor(statusCode, message, errors = [], isOperational = true, stack = '') {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
    this.isOperational = isOperational;
    
    if (stack) {
      this.stack = stack;
    } else {
      Error.captureStackTrace(this, this.constructor);
    }
  }
}

export default ApiError;
