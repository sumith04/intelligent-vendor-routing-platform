import mongoose from 'mongoose';

const routingLogSchema = new mongoose.Schema(
  {
    incomingRequest: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },
    selectedStrategy: {
      type: String,
      required: true,
      index: true,
    },
    selectedVendor: {
      type: String,
      required: true,
      index: true,
    },
    routingReason: {
      type: String,
      default: '',
    },
    latency: {
      type: Number, // Response time from the vendor in ms
      default: 0,
    },
    retryCount: {
      type: Number,
      default: 0,
    },
    requestTimestamp: {
      type: Date,
      required: true,
      default: Date.now,
    },
    responseTimestamp: {
      type: Date,
    },
    finalResponse: {
      type: mongoose.Schema.Types.Mixed,
    },
    executionTime: {
      type: Number, // Total orchestration process execution time in ms
      default: 0,
    },
    status: {
      type: String,
      required: true,
      enum: ['SUCCESS', 'FAILED'],
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

// Compound index for querying log history
routingLogSchema.index({ selectedVendor: 1, status: 1, createdAt: -1 });

export const RoutingLog = mongoose.model('RoutingLog', routingLogSchema);
export default RoutingLog;
