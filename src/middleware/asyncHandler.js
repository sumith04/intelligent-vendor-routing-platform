/**
 * Wrap asynchronous request handlers to automatically forward exceptions to the global error middleware.
 * 
 * @param {Function} fn - Async controller route handler function
 * @returns {Function} Express middleware wrapper
 */
export const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

export default asyncHandler;
