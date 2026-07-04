import ApiError from '../utils/apiError.js';
import { STATUS_CODES } from '../constants/statusCodes.js';

/**
 * Reusable middleware to validate request attributes using Joi schemas.
 * 
 * @param {object} schema - Joi Schema to validate against
 * @param {string} [source='body'] - Request object property to inspect ('body', 'params', 'query')
 * @returns {Function} Express middleware function
 */
export const validate = (schema, source = 'body') => {
  return (req, res, next) => {
    const { value, error } = schema.validate(req[source], {
      abortEarly: false,
      stripUnknown: true,
      allowUnknown: false,
    });

    if (error) {
      const errorDetails = error.details.map((detail) => ({
        field: detail.path.join('.'),
        message: detail.message,
      }));
      
      const apiError = new ApiError(
        STATUS_CODES.BAD_REQUEST,
        'Request validation failed.',
        errorDetails
      );
      return next(apiError);
    }

    // Overwrite the request parameters with the validated and casted values
    req[source] = value;
    next();
  };
};

export default validate;
