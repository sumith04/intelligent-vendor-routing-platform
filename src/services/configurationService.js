import { logger } from '../config/logger.js';
import RoutingConfiguration from '../models/routingConfiguration.js';

/**
 * Service to load and initialize capability routing configurations.
 */
class ConfigurationService {
  /**
   * Retrieves the active routing configurations for a specific capability.
   * Self-healing: Creates a default configuration if none exists.
   * 
   * @param {string} capability - KYC capability string
   * @returns {Promise<object>} Routing configuration model instance
   */
  async getConfiguration(capability) {
    logger.debug(`Loading routing configuration for capability: ${capability}`);

    let config = await RoutingConfiguration.findOne({ capability, isActive: true });

    if (!config) {
      logger.info(`No active RoutingConfiguration found for ${capability}. Creating self-healing system defaults.`);
      
      // Initialize with default parameters
      config = await RoutingConfiguration.create({
        capability,
        activeStrategy: 'PRIORITY',
        priorityOrder: ['Vendor A', 'Vendor B', 'Vendor C'],
        weightedDistribution: {
          'Vendor A': 50,
          'Vendor B': 30,
          'Vendor C': 20,
        },
        latencyThreshold: 2000,
        errorThreshold: 5,
        retryCount: 2,
        retryDelay: 1000,
        timeoutOverride: 5000,
        fallbackVendors: ['Vendor B', 'Vendor C'],
        healthThreshold: 50,
        isActive: true,
        createdBy: 'SYSTEM_SHLD',
      });
    }

    return config;
  }
}

export default new ConfigurationService();
