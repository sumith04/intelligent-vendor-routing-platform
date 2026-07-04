import { logger } from '../config/logger.js';
import Vendor from '../models/vendor.js';

/**
 * Service responsible for recalculating and persisting runtime vendor metrics.
 */
class MetricsUpdater {
  /**
   * Recalculates operational stats and saves them to MongoDB.
   * 
   * @param {string} vendorId - Target vendor ID
   * @param {number} latency - Response time of the current request in ms
   * @param {boolean} success - Transaction outcome status
   * @param {number} [healthThreshold=50] - Threshold below which vendor is marked UNHEALTHY
   * @returns {Promise<void>}
   */
  async updateMetrics(vendorId, latency, success, healthThreshold = 50) {
    logger.debug(`MetricsUpdater: Updating statistics for vendor ID: ${vendorId} (Latency: ${latency}ms, Success: ${success})`);

    try {
      const vendor = await Vendor.findById(vendorId);
      if (!vendor) {
        logger.error(`MetricsUpdater: Vendor with ID ${vendorId} not found.`);
        return;
      }

      // Increment counters
      const total = (vendor.totalRequests ?? 0) + 1;
      const successCount = (vendor.successCount ?? 0) + (success ? 1 : 0);
      const failureCount = (vendor.failureCount ?? 0) + (success ? 0 : 1);

      // Latency statistics
      const minLatency = vendor.minLatency === 0 
        ? latency 
        : Math.min(vendor.minLatency ?? latency, latency);
      const maxLatency = Math.max(vendor.maxLatency ?? 0, latency);
      const averageLatency = Math.round(
        (((vendor.averageLatency ?? 0) * (vendor.totalRequests ?? 0)) + latency) / total
      );

      // Availability Percentage (0.00% to 100.00%)
      const availability = Math.round((successCount / total) * 10000) / 100;

      // Health Score Calculation
      const successRate = successCount / total;
      const failureRate = failureCount / total;

      const availabilityComponent = availability * 0.4;
      const successComponent = successRate * 40.0;
      const failurePenalty = failureRate * 20.0;
      const latencyPenalty = Math.min((averageLatency / 100), 40.0);

      const healthScore = Math.max(
        0,
        Math.min(
          100,
          Math.round((availabilityComponent + successComponent - failurePenalty - latencyPenalty) * 100) / 100
        )
      );

      // Determine operational health status
      const healthStatus = healthScore >= healthThreshold ? 'HEALTHY' : 'UNHEALTHY';

      // Save properties to Mongoose model
      vendor.totalRequests = total;
      vendor.successCount = successCount;
      vendor.failureCount = failureCount;
      vendor.minLatency = minLatency;
      vendor.maxLatency = maxLatency;
      vendor.averageLatency = averageLatency;
      vendor.availability = availability;
      vendor.healthScore = healthScore;
      vendor.healthStatus = healthStatus;
      vendor.lastUsed = new Date();

      await vendor.save();

      logger.info(`MetricsUpdater: Vendor [${vendor.name}] metrics recalculated. HealthScore: ${healthScore} (${healthStatus}) | Avg Latency: ${averageLatency}ms`);
    } catch (error) {
      logger.error(`MetricsUpdater: Failed to update metrics for vendor ID ${vendorId} -> ${error.message}`);
    }
  }
}

export default new MetricsUpdater();
export { MetricsUpdater };
