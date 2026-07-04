import { logger } from '../config/logger.js';

/**
 * Strategy to select a vendor based on configured percentage traffic weights.
 */
export class WeightedStrategy {
  /**
   * Distributes traffic proportionally according to weights.
   * 
   * @param {Array} vendors - Eligible active vendors list
   * @param {object} request - Incoming request object
   * @param {object} configuration - Routing configuration details
   * @returns {object} Selected vendor
   */
  execute(vendors, request, configuration) {
    logger.debug('Executing Weighted Routing Strategy');

    if (!vendors || vendors.length === 0) {
      throw new Error('WeightedStrategy: No vendors provided.');
    }

    const distribution = configuration?.weightedDistribution || {};

    // Map eligible vendors to their configured or default weights
    const weightedItems = vendors.map((vendor) => {
      let weight = 0;
      
      if (distribution instanceof Map) {
        weight = distribution.get(vendor.name) ?? distribution.get(vendor._id.toString());
      } else {
        weight = distribution[vendor.name] ?? distribution[vendor._id.toString()];
      }

      // Fall back to vendor model weight if config doesn't specify
      if (weight === undefined || weight === null) {
        weight = vendor.weight ?? 1;
      }

      return { vendor, weight: Number(weight) };
    });

    const totalWeight = weightedItems.reduce((sum, item) => sum + item.weight, 0);

    if (totalWeight <= 0) {
      logger.warn('WeightedStrategy: Total weight is 0 or negative. Falling back to random selection.');
      const randomIndex = Math.floor(Math.random() * vendors.length);
      return vendors[randomIndex];
    }

    // Roll a random float between [0, totalWeight)
    const roll = Math.random() * totalWeight;
    let cumulative = 0;

    for (const item of weightedItems) {
      cumulative += item.weight;
      if (roll <= cumulative) {
        return item.vendor;
      }
    }

    return vendors[0];
  }
}

export default WeightedStrategy;
