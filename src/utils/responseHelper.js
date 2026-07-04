/**
 * Format and send a successful HTTP response.
 * 
 * @param {object} res - Express response object
 * @param {string} message - Response status/success message
 * @param {any} [data=null] - Payload data payload to include in response
 * @param {number} [statusCode=200] - HTTP status code
 * @returns {object} res.json()
 */
export const sendSuccess = (res, message, data = null, statusCode = 200) => {
  return res.status(statusCode).json({
    success: true,
    message,
    ...(data !== null && { data }),
  });
};

/**
 * Format and send an error HTTP response.
 * 
 * @param {object} res - Express response object
 * @param {string} message - Error description
 * @param {number} [statusCode=500] - HTTP status code
 * @param {any} [errors=null] - Detailed list/object of specific error causes (e.g. Joi validation messages)
 * @returns {object} res.json()
 */
export const sendError = (res, message, statusCode = 500, errors = null) => {
  return res.status(statusCode).json({
    success: false,
    message,
    ...(errors !== null && { errors }),
  });
};

export default {
  sendSuccess,
  sendError,
};
