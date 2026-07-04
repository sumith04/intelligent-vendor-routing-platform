import mongoose from 'mongoose';
import { logger } from '../config/logger.js';
import Vendor from '../models/vendor.js';
import configurationService from './configurationService.js';
import strategyFactory from '../strategies/strategyFactory.js';
import vendorClient from './vendorClient.js';
import retryService from './retryService.js';
import metricsUpdater from './metricsUpdater.js';
import routingLogger from './routingLogger.js';
import ApiError from '../utils/apiError.js';
import { STATUS_CODES } from '../constants/statusCodes.js';

/**
 * Service orchestrating the complete vendor routing process.
 */
class RoutingService {
  constructor() {
    // Background task to automatically reset vendor request counts every 60 seconds
    setInterval(async () => {
      try {
        if (mongoose.connection && mongoose.connection.readyState === 1) {
          await Vendor.updateMany({}, { currentRequestCount: 0 });
          logger.debug('RoutingService: Automatically reset vendor request counters.');
        }
      } catch (err) {
        logger.error(`RoutingService: Error resetting rate-limit counters -> ${err.message}`);
      }
    }, 60000);
  }

  /**
   * Evaluates the active strategy and routes the KYC request.
   * 
   * @param {object} inputPayload - Raw request (capability, payload, requirements, routingConfiguration overrides)
   * @returns {Promise<object>} Standardized routing response object
   */
  async routeVerification(inputPayload) {
    const startTime = Date.now();

    // Support both PascalCase and camelCase inputs
    const capability = inputPayload.capability || inputPayload.Capability;
    const dataPayload = inputPayload.payload || inputPayload.Payload;
    const requirements = inputPayload.requirements || inputPayload.Requirements || {};
    const configOverrides = inputPayload.routingConfiguration || inputPayload.RoutingConfiguration;

    logger.info(`RoutingService: Incoming transaction request for capability [${capability}]`);

    // 1. Load Routing Configuration from MongoDB
    let config = await configurationService.getConfiguration(capability);

    // Merge overrides if passed in request body
    if (configOverrides) {
      logger.info(`RoutingService: Merging config overrides for this transaction request.`);
      config = { ...config.toObject(), ...configOverrides };
    }

    // 2. Query all vendors that support the capability
    const vendors = await Vendor.find({ capabilities: capability });
    
    if (!vendors || vendors.length === 0) {
      throw new ApiError(
        STATUS_CODES.BAD_REQUEST,
        `No registered vendors found that support capability: ${capability}`
      );
    }

    // 3. Remove inactive vendors
    const activeVendors = vendors.filter((v) => v.activeStatus === 'ACTIVE');
    if (activeVendors.length === 0) {
      throw new ApiError(
        STATUS_CODES.SERVICE_UNAVAILABLE,
        `All vendors supporting capability [${capability}] are currently INACTIVE.`
      );
    }

    // 4. Remove unhealthy vendors (self-healing fallback: if all are unhealthy, fall back to active list)
    let healthyVendors = activeVendors.filter((v) => v.healthStatus === 'HEALTHY');
    if (healthyVendors.length === 0) {
      logger.warn(`RoutingService: All active vendors for [${capability}] are unhealthy. Falling back to evaluate active list.`);
      healthyVendors = activeVendors;
    }

    // 5. Remove vendors that have exceeded their rate limits
    const eligibleVendors = healthyVendors.filter((v) => {
      if (!v.rateLimitPerMinute || v.rateLimitPerMinute <= 0) return true;
      return (v.currentRequestCount ?? 0) < v.rateLimitPerMinute;
    });

    if (eligibleVendors.length === 0) {
      throw new ApiError(
        STATUS_CODES.BAD_GATEWAY,
        `All active/healthy vendors for [${capability}] have exceeded their rate limits.`
      );
    }

    // 6. StrategyFactory selects routing strategy
    const activeStrategyName = config.activeStrategy || 'PRIORITY';
    const strategy = strategyFactory.getStrategy(activeStrategyName);

    // 7. Strategy chooses best vendor
    const selectedVendor = strategy.execute(eligibleVendors, dataPayload, config);
    logger.info(`RoutingService: Selected vendor [${selectedVendor.name}] using [${activeStrategyName}] strategy.`);

    // Increment request count in MongoDB for the chosen vendor
    await Vendor.findByIdAndUpdate(selectedVendor._id, { $inc: { currentRequestCount: 1 } });

    // 8. VendorClient invokes vendor + RetryService handles retries
    const { result: clientResponse, attempt } = await retryService.execute(
      vendorClient.invoke.bind(vendorClient),
      selectedVendor,
      dataPayload,
      config
    );

    // 9. MetricsUpdater updates vendor statistics
    const responseLatency = clientResponse.latency;
    await metricsUpdater.updateMetrics(
      selectedVendor._id,
      responseLatency,
      clientResponse.success,
      config.healthThreshold
    );

    // 10. Compute execution latency and reason
    const totalExecutionTime = Date.now() - startTime;
    let routingReason = `Vendor [${selectedVendor.name}] successfully routed via ${activeStrategyName}.`;
    
    if (!clientResponse.success) {
      routingReason = `Vendor [${selectedVendor.name}] routed via ${activeStrategyName} failed: ${clientResponse.error}`;
    } else if (attempt > 0) {
      routingReason = `Vendor [${selectedVendor.name}] routed via ${activeStrategyName} succeeded after ${attempt} retries.`;
    }

    // 11. RoutingLogger stores routing decision to MongoDB
    const logEntry = {
      incomingRequest: { capability, payload: dataPayload, requirements },
      selectedStrategy: activeStrategyName,
      selectedVendor: selectedVendor.name,
      routingReason,
      latency: responseLatency,
      retryCount: attempt,
      requestTimestamp: new Date(startTime),
      responseTimestamp: new Date(),
      finalResponse: clientResponse.success 
        ? clientResponse.data 
        : { error: clientResponse.error, details: clientResponse.data },
      executionTime: totalExecutionTime,
      status: clientResponse.success ? 'SUCCESS' : 'FAILED',
    };
    
    await routingLogger.log(logEntry);

    // 12. Return standardized response
    return {
      status: clientResponse.success ? 'SUCCESS' : 'FAILED',
      vendorUsed: selectedVendor.name,
      routingStrategy: activeStrategyName,
      routingReason,
      latency: responseLatency,
      retryCount: attempt,
      response: clientResponse.success ? clientResponse.data : { error: clientResponse.error },
    };
  }
}

export default new RoutingService();
export { RoutingService };
