import { logger } from '../config/logger.js';

/**
 * Strategy to select a primary vendor and switch to fallback options if the primary is offline or unhealthy.
 */
export class FailoverStrategy {
  /**
   * Selects the primary vendor if healthy, otherwise selects fallback options in sequence.
   * 
   * @param {Array} vendors - Eligible active/healthy vendors list
   * @param {object} request - Incoming request object
   * @param {object} configuration - Routing configuration details
   * @returns {object} Selected vendor
   */
  execute(vendors, request, configuration) {
    logger.debug('Executing Failover Routing Strategy');

    if (!vendors || vendors.length === 0) {
      throw new Error('FailoverStrategy: No vendors provided.');
    }

    const priorityOrder = configuration?.priorityOrder || [];
    const fallbacks = configuration?.fallbackVendors || [];

    // The primary vendor is defined as the first item in the priorityOrder array
    const primaryName = priorityOrder[0] || vendors[0]?.name;

    // Check if the primary vendor is active and healthy (present in the eligible list)
    const primaryVendor = vendors.find((v) => v.name === primaryName);
    if (primaryVendor) {
      logger.debug(`FailoverStrategy: Selecting healthy primary vendor -> ${primaryName}`);
      return primaryVendor;
    }

    // Primary vendor is missing/unhealthy. Cycle through the fallback list in order
    logger.warn(`FailoverStrategy: Primary vendor [${primaryName}] is unhealthy or inactive. Commencing fallback check...`);
    
    for (const fallbackName of fallbacks) {
      const fallbackVendor = vendors.find((v) => v.name === fallbackName);
      if (fallbackVendor) {
        logger.info(`FailoverStrategy: Found active fallback vendor -> ${fallbackName}`);
        return fallbackVendor;
      }
    }

    // Default fallback: return the first available vendor from the active list
    logger.warn('FailoverStrategy: Primary and all fallback vendors are unhealthy/inactive. Defaulting to first available vendor.');
    return vendors[0];
  }
}

export default FailoverStrategy;
