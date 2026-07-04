import { logger } from '../config/logger.js';

/**
 * Strategy to select a vendor based on dynamic operational health scores.
 */
export class HealthBasedStrategy {
  /**
   * Evaluates vendors and selects the one with the highest computed composite health score.
   * 
   * @param {Array} vendors - Eligible active vendors list
   * @param {object} request - Incoming request object
   * @param {object} configuration - Routing configuration details
   * @returns {object} Selected vendor
   */
  execute(vendors, request, configuration) {
    logger.debug('Executing Health-Based Routing Strategy');

    if (!vendors || vendors.length === 0) {
      throw new Error('HealthBasedStrategy: No vendors provided.');
    }

    const scoredVendors = vendors.map((vendor) => {
      const totalRequests = (vendor.successCount || 0) + (vendor.failureCount || 0);
      const successRate = totalRequests > 0 ? (vendor.successCount || 0) / totalRequests : 1.0;
      const failureRate = totalRequests > 0 ? (vendor.failureCount || 0) / totalRequests : 0.0;
      
      const availability = vendor.availability ?? 100.0; // 0 to 100
      const latencyMs = vendor.averageLatency ?? 150.0; // average latency in ms

      // 1. Availability factor (weight: 40% of standard score)
      const availabilityComponent = availability * 0.4;

      // 2. Success rate factor (weight: 40% of standard score)
      const successComponent = successRate * 40.0;

      // 3. Failure rate penalty (subtract up to 20 points)
      const failurePenalty = failureRate * 20.0;

      // 4. Latency penalty (subtract points based on speed; 1000ms = 10 point penalty, capped at 40 points)
      const latencyPenalty = Math.min((latencyMs / 100), 40.0);

      // Composite Health Score
      const healthScore = availabilityComponent + successComponent - failurePenalty - latencyPenalty;

      logger.debug(`Vendor [${vendor.name}] health score evaluation: ${healthScore.toFixed(2)} (Avail: ${availabilityComponent.toFixed(1)}, Success: ${successComponent.toFixed(1)}, FailPenalty: ${failurePenalty.toFixed(1)}, LatencyPenalty: ${latencyPenalty.toFixed(1)})`);

      return { vendor, score: healthScore };
    });

    // Sort descending by score
    const sorted = [...scoredVendors].sort((a, b) => b.score - a.score);
    return sorted[0].vendor;
  }
}

export default HealthBasedStrategy;
