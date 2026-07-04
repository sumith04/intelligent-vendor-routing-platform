import Joi from 'joi';

/**
 * Validation schema for request payloads directed to AI optimizations/explanations.
 */
export const generateConfigSchema = Joi.object({
  targetCost: Joi.number().min(0).precision(2),
  maxLatencyMs: Joi.number().integer().min(10),
  minSuccessRate: Joi.number().min(0.5).max(1.0),
  capabilities: Joi.array().items(Joi.string()).min(1),
}).min(1);

export const explainDecisionSchema = Joi.object({
  transactionId: Joi.string().required().messages({
    'any.required': 'Transaction identifier (transactionId) is required for explanation mapping.'
  }),
});

export default {
  generateConfigSchema,
  explainDecisionSchema,
};
