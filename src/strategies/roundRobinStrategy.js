import { logger } from '../config/logger.js';

/**
 * Strategy to select a vendor sequentially to distribute load evenly.
 */
export class RoundRobinStrategy {
  constructor() {
    // Map to track current index per capability in-memory
    this.counters = {};
  }

  /**
   * Rotates vendors sequentially.
   * 
   * @param {Array} vendors - Eligible active vendors list
   * @param {object} request - Incoming request object
   * @param {object} configuration - Routing configuration details
   * @returns {object} Selected vendor
   */
  execute(vendors, request, configuration) {
    logger.debug('Executing Round Robin Routing Strategy');

    if (!vendors || vendors.length === 0) {
      throw new Error('RoundRobinStrategy: No vendors provided.');
    }

    const capability = configuration?.capability || 'default';

    if (this.counters[capability] === undefined) {
      this.counters[capability] = 0;
    }

    const index = this.counters[capability] % vendors.length;
    
    // Increment index counter and wrap around to prevent overflow
    this.counters[capability] = (this.counters[capability] + 1) % 1000000;

    return vendors[index];
  }
}

export default RoundRobinStrategy;
