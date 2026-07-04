import mongoose from 'mongoose';
import { CAPABILITIES } from '../constants/capabilities.js';

const vendorSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    displayName: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    capabilities: {
      type: [String],
      required: true,
      enum: Object.values(CAPABILITIES),
      index: true,
    },
    priority: {
      type: Number,
      required: true,
      min: 1,
      default: 1,
      index: true,
    },
    weight: {
      type: Number,
      required: true,
      min: 1,
      max: 100,
      default: 50,
    },
    costPerRequest: {
      type: Number,
      required: true,
      min: 0,
      default: 0.0,
    },
    timeout: {
      type: Number,
      required: true,
      min: 0,
      default: 5000, // milliseconds
    },
    rateLimitPerMinute: {
      type: Number,
      required: true,
      min: 0,
      default: 60,
    },
    currentRequestCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    supportedFeatures: {
      type: [String],
      default: [],
    },
    baseUrl: {
      type: String,
      required: true,
      trim: true,
    },
    headers: {
      type: Map,
      of: String,
      default: {},
    },
    authType: {
      type: String,
      enum: ['API_KEY', 'BEARER_TOKEN', 'BASIC', 'NONE'],
      default: 'NONE',
    },
    authCredentials: {
      type: Map,
      of: String,
      default: {},
    },
    averageLatency: {
      type: Number,
      default: 0,
      min: 0,
    },
    minLatency: {
      type: Number,
      default: 0,
      min: 0,
    },
    maxLatency: {
      type: Number,
      default: 0,
      min: 0,
    },
    successCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    failureCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    totalRequests: {
      type: Number,
      default: 0,
      min: 0,
    },
    availability: {
      type: Number,
      default: 100.0, // percentage (0.0 to 100.0)
      min: 0,
      max: 100,
    },
    healthScore: {
      type: Number,
      default: 100.0,
      min: 0,
      max: 100,
    },
    healthStatus: {
      type: String,
      enum: ['HEALTHY', 'UNHEALTHY'],
      default: 'HEALTHY',
      index: true,
    },
    activeStatus: {
      type: String,
      enum: ['ACTIVE', 'INACTIVE', 'MAINTENANCE'],
      default: 'ACTIVE',
      index: true,
    },
    lastUsed: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Compound indexes for rapid lookup by routing algorithms
vendorSchema.index({ activeStatus: 1, capabilities: 1 });
vendorSchema.index({ activeStatus: 1, priority: 1, weight: -1 });

export const Vendor = mongoose.model('Vendor', vendorSchema);
export default Vendor;
