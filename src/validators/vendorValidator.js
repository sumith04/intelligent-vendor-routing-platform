import Joi from 'joi';
import { CAPABILITIES } from '../constants/capabilities.js';

const capabilitiesValues = Object.values(CAPABILITIES);
const objectIdPattern = /^[0-9a-fA-F]{24}$/;

/**
 * Validation schema for registering a new vendor.
 */
export const createVendorSchema = Joi.object({
  name: Joi.string().trim().min(2).max(100).required().messages({
    'any.required': 'Vendor name is required.',
    'string.min': 'Vendor name must be at least 2 characters.',
  }),
  displayName: Joi.string().trim().min(2).max(100).required().messages({
    'any.required': 'Display name is required.'
  }),
  description: Joi.string().trim().max(500).allow('').default(''),
  capabilities: Joi.array()
    .items(Joi.string().valid(...capabilitiesValues).required())
    .min(1)
    .required()
    .messages({
      'any.required': 'Capabilities are required.',
      'array.min': 'At least one capability must be specified.',
      'any.only': `Capabilities must be valid verification types: ${capabilitiesValues.join(', ')}`
    }),
  priority: Joi.number().integer().positive().required().messages({
    'number.positive': 'Priority must be a positive integer.'
  }),
  weight: Joi.number().integer().min(1).max(100).required().messages({
    'number.min': 'Weight must be between 1 and 100.',
    'number.max': 'Weight must be between 1 and 100.'
  }),
  costPerRequest: Joi.number().min(0).required().messages({
    'number.min': 'Cost cannot be negative.'
  }),
  timeout: Joi.number().integer().min(0).required().messages({
    'number.min': 'Timeout cannot be negative.'
  }),
  rateLimitPerMinute: Joi.number().integer().min(0).required().messages({
    'number.min': 'Rate limit cannot be negative.'
  }),
  supportedFeatures: Joi.array().items(Joi.string()).default([]),
  baseUrl: Joi.string().uri().required().messages({
    'any.required': 'Base URL is required.',
    'string.uri': 'Base URL must be a valid HTTP/HTTPS URI.'
  }),
  headers: Joi.object().pattern(Joi.string(), Joi.string()).default({}),
  authType: Joi.string().valid('API_KEY', 'BEARER_TOKEN', 'BASIC', 'NONE').default('NONE'),
  authCredentials: Joi.object().pattern(Joi.string(), Joi.string()).default({}),
  activeStatus: Joi.string().valid('ACTIVE', 'INACTIVE', 'MAINTENANCE').default('ACTIVE'),
});

/**
 * Validation schema for updating an existing vendor.
 */
export const updateVendorSchema = Joi.object({
  name: Joi.string().trim().min(2).max(100),
  displayName: Joi.string().trim().min(2).max(100),
  description: Joi.string().trim().max(500).allow(''),
  capabilities: Joi.array()
    .items(Joi.string().valid(...capabilitiesValues).required())
    .min(1)
    .messages({
      'any.only': `Capabilities must be valid verification types: ${capabilitiesValues.join(', ')}`
    }),
  priority: Joi.number().integer().positive(),
  weight: Joi.number().integer().min(1).max(100),
  costPerRequest: Joi.number().min(0),
  timeout: Joi.number().integer().min(0),
  rateLimitPerMinute: Joi.number().integer().min(0),
  supportedFeatures: Joi.array().items(Joi.string()),
  baseUrl: Joi.string().uri(),
  headers: Joi.object().pattern(Joi.string(), Joi.string()),
  authType: Joi.string().valid('API_KEY', 'BEARER_TOKEN', 'BASIC', 'NONE'),
  authCredentials: Joi.object().pattern(Joi.string(), Joi.string()),
  activeStatus: Joi.string().valid('ACTIVE', 'INACTIVE', 'MAINTENANCE'),
}).min(1);

/**
 * Validation schema for checking vendor IDs.
 */
export const vendorIdSchema = Joi.object({
  id: Joi.string().pattern(objectIdPattern).required().messages({
    'string.pattern.base': 'Invalid Vendor ID format. Must be a 24-character hexadecimal Mongoose ObjectId.'
  }),
});

export default {
  createVendorSchema,
  updateVendorSchema,
  vendorIdSchema,
};
