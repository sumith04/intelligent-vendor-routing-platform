import Joi from 'joi';
import { CAPABILITIES } from '../constants/capabilities.js';

const capabilitiesValues = Object.values(CAPABILITIES);

/**
 * Validation schema for the core routing query API.
 */
export const routingRequestSchema = Joi.object({
  // Accept standard camelCase or PascalCase fields
  capability: Joi.string()
    .valid(...capabilitiesValues)
    .required()
    .messages({
      'any.required': 'Capability (verification service type) is required.',
      'any.only': `Capability must be one of: ${capabilitiesValues.join(', ')}`
    }),
  
  payload: Joi.object().required().messages({
    'any.required': 'Verification data payload is required.'
  }),

  requirements: Joi.object().optional(),

  routingConfiguration: Joi.object().keys({
    activeStrategy: Joi.string().optional(),
    priorityOrder: Joi.array().items(Joi.string()).optional(),
    weightedDistribution: Joi.object().pattern(Joi.string(), Joi.number()).optional(),
    latencyThreshold: Joi.number().min(0).optional(),
    errorThreshold: Joi.number().min(0).optional(),
    retryCount: Joi.number().min(0).optional(),
    retryDelay: Joi.number().min(0).optional(),
    timeoutOverride: Joi.number().min(0).optional(),
    fallbackVendors: Joi.array().items(Joi.string()).optional(),
    healthThreshold: Joi.number().min(0).max(100).optional(),
  }).optional(),
});

/**
 * Validation schema for routing logs query filters.
 */
export const getRoutingLogsQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
  vendor: Joi.string().trim().optional(),
  strategy: Joi.string().trim().optional(),
  status: Joi.string().trim().valid('SUCCESS', 'FAILED', 'success', 'failed').optional(),
});

export default {
  routingRequestSchema,
  getRoutingLogsQuerySchema,
};
