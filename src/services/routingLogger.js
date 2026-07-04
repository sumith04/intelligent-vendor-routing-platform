import { logger } from '../config/logger.js';
import RoutingLog from '../models/routingLog.js';

/**
 * Service facilitating transaction tracking and database routing logs audits.
 */
class RoutingLogger {
  /**
   * Records a routing event log to MongoDB.
   * 
   * @param {object} logData - Routing strategy, selected vendor, latency, and response payloads
   * @returns {Promise<object|null>} Saved Mongoose model or null on error
   */
  async log(logData) {
    try {
      const routingLog = new RoutingLog(logData);
      const savedLog = await routingLog.save();
      
      logger.info(`RoutingLogger: Routing transaction saved in MongoDB. Txn ID: ${savedLog._id} | Selected: ${logData.selectedVendor} (${logData.status})`);
      
      return savedLog;
    } catch (error) {
      logger.error(`RoutingLogger: Failed to save routing log to database -> ${error.message}`);
      return null;
    }
  }
}

export default new RoutingLogger();
export { RoutingLogger };
