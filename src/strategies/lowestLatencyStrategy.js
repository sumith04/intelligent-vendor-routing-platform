import { logger } from '../config/logger.js';

/**
 * Strategy to select the vendor with the lowest response latency.
 */
export class LowestLatencyStrategy {
  /**
   * Selects vendor having lowest average latency.
   * 
   * @param {Array} vendors - Eligible active vendors list
   * @param {object} request - Incoming request object
   * @param {object} configuration - Routing configuration details
   * @returns {object} Selected vendor
   */
  execute(vendors, request, configuration) {
    logger.debug('Executing Lowest Latency Routing Strategy');

    if (!vendors || vendors.length === 0) {
      throw new Error('LowestLatencyStrategy: No vendors provided.');
    }

    // Sort vendors by averageLatency in ascending order
    const sorted = [...vendors].sort((a, b) => {
      const latencyA = a.averageLatency ?? 0;
      const latencyB = b.averageLatency ?? 0;
      return latencyA - latencyB;
    });

    return sorted[0];
  }
}

export default LowestLatencyStrategy;
