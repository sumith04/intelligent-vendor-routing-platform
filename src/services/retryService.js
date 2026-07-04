import { logger } from '../config/logger.js';

/**
 * Service providing transaction retry mechanisms with exponential backoff.
 */
class RetryService {
  /**
   * Executes a task function with retry criteria.
   * 
   * @param {Function} invokeFn - The function that calls the vendor client
   * @param {object} vendor - Targeted vendor document
   * @param {object} payload - Action parameters
   * @param {object} config - Configuration options (retry count, base delay)
   * @returns {Promise<object>} Returns { result, attempt } where result is the normalized response
   */
  async execute(invokeFn, vendor, payload, config) {
    const maxRetries = config?.retryCount ?? 3;
    const baseDelay = config?.retryDelay ?? 1000;
    
    let attempt = 0;
    let result;

    while (attempt <= maxRetries) {
      // Execute call
      result = await invokeFn(vendor, payload, config?.timeoutOverride);

      if (result.success) {
        return { result, attempt };
      }

      const status = result.statusCode;
      
      // Retryable conditions: Server Errors (5xx), Rate Limits (429), Gateway Timeouts (504, 503)
      const isRetryable = status >= 500 || status === 429 || status === 504 || status === 503;

      if (!isRetryable) {
        logger.debug(`RetryService: Failure status [${status}] is not retryable. Aborting.`);
        break;
      }

      if (attempt >= maxRetries) {
        logger.warn(`RetryService: Max retries (${maxRetries}) reached for vendor [${vendor.name}].`);
        break;
      }

      attempt++;
      
      // Calculate delay with exponential backoff
      const delayMs = baseDelay * Math.pow(2, attempt - 1);
      
      logger.info(`RetryService: Attempt ${attempt}/${maxRetries} failed for [${vendor.name}] (Status: ${status}). Retrying in ${delayMs}ms...`);
      
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }

    return { result, attempt };
  }
}

export default new RetryService();
export { RetryService };
