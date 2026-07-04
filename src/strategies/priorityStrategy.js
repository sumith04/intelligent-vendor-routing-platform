import { logger } from '../config/logger.js';

/**
 * Strategy to select a vendor based on a priority order sequence.
 */
export class PriorityStrategy {
  /**
   * Evaluates and selects the highest priority active vendor.
   * 
   * @param {Array} vendors - Eligible active vendors list
   * @param {object} request - Incoming request object
   * @param {object} configuration - Routing configuration details
   * @returns {object} Selected vendor
   */
  execute(vendors, request, configuration) {
    logger.debug('Executing Priority Routing Strategy');

    if (!vendors || vendors.length === 0) {
      throw new Error('PriorityStrategy: No vendors provided.');
    }

    const order = configuration?.priorityOrder || [];

    if (order.length > 0) {
      // Sort according to positions in the configuration priorityOrder array
      const sorted = [...vendors].sort((a, b) => {
        let indexA = order.indexOf(a.name);
        let indexB = order.indexOf(b.name);
        
        // Push unlisted vendors to the bottom
        if (indexA === -1) indexA = 9999;
        if (indexB === -1) indexB = 9999;
        
        return indexA - indexB;
      });
      
      return sorted[0];
    }

    // Default fallback: Sort by vendor priority rank (lowest numerical value first)
    const sorted = [...vendors].sort((a, b) => (a.priority ?? 999) - (b.priority ?? 999));
    return sorted[0];
  }
}

export default PriorityStrategy;
