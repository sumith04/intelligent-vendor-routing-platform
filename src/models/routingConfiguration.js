import mongoose from 'mongoose';
import { CAPABILITIES } from '../constants/capabilities.js';
import { ROUTING_STRATEGIES } from '../constants/routingStrategies.js';

const routingConfigurationSchema = new mongoose.Schema(
  {
    capability: {
      type: String,
      required: true,
      unique: true,
      enum: Object.values(CAPABILITIES),
      index: true,
    },
    activeStrategy: {
      type: String,
      required: true,
      enum: Object.values(ROUTING_STRATEGIES),
      default: 'PRIORITY',
    },
    priorityOrder: {
      type: [String], // Array of Vendor names or IDs in decreasing order of priority
      default: [],
    },
    weightedDistribution: {
      type: Map, // Maps Vendor ID or Name (string) to numeric weight (0-100)
      of: Number,
      default: {},
    },
    latencyThreshold: {
      type: Number,
      default: 2000, // ms threshold
      min: 0,
    },
    errorThreshold: {
      type: Number,
      default: 5, // Consecutive errors before temporary bypass/shunting
      min: 0,
    },
    retryCount: {
      type: Number,
      default: 3,
      min: 0,
    },
    retryDelay: {
      type: Number,
      default: 1000, // ms delay
      min: 0,
    },
    timeoutOverride: {
      type: Number,
      default: 5000, // ms timeout override for HTTP client requests
      min: 0,
    },
    fallbackVendors: {
      type: [String], // Array of fallback Vendor names or IDs
      default: [],
    },
    healthThreshold: {
      type: Number,
      default: 90, // Minimum health score (0-100)
      min: 0,
      max: 100,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    createdBy: {
      type: String,
      default: 'SYSTEM',
    },
  },
  {
    timestamps: true,
  }
);

export const RoutingConfiguration = mongoose.model(
  'RoutingConfiguration',
  routingConfigurationSchema
);

export default RoutingConfiguration;
