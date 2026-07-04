import axios from 'axios';
import { logger } from '../config/logger.js';

/**
 * Service facilitating HTTP integrations with verification vendors.
 */
class VendorClient {
  /**
   * Dispatches a transaction request to a specific vendor.
   * 
   * @param {object} vendor - Mongoose Vendor document
   * @param {object} payload - Request payload data
   * @param {number} [timeoutOverride=null] - Overriding timeout setting
   * @returns {Promise<object>} Normalized response properties
   */
  async invoke(vendor, payload, timeoutOverride = null) {
    const startTime = Date.now();
    const url = vendor.baseUrl;
    const timeout = timeoutOverride || vendor.timeout || 5000;

    // 1. Initialize standard request headers
    const headers = {
      'Content-Type': 'application/json',
    };

    // 2. Map custom headers stored in the vendor profile
    if (vendor.headers) {
      const modelHeaders = vendor.headers instanceof Map 
        ? Object.fromEntries(vendor.headers) 
        : vendor.headers;
      Object.assign(headers, modelHeaders);
    }

    // 3. Apply Authentication credentials
    if (vendor.authType && vendor.authType !== 'NONE') {
      const credentials = vendor.authCredentials instanceof Map
        ? Object.fromEntries(vendor.authCredentials)
        : vendor.authCredentials;

      switch (vendor.authType) {
        case 'API_KEY': {
          const keyName = credentials.keyName || 'x-api-key';
          headers[keyName] = credentials.apiKey || '';
          break;
        }
        case 'BEARER_TOKEN': {
          headers['Authorization'] = `Bearer ${credentials.token || ''}`;
          break;
        }
        case 'BASIC': {
          const username = credentials.username || '';
          const password = credentials.password || '';
          const base64 = Buffer.from(`${username}:${password}`).toString('base64');
          headers['Authorization'] = `Basic ${base64}`;
          break;
        }
        default:
          break;
      }
    }

    logger.debug(`VendorClient: Invoking vendor [${vendor.name}] at: ${url} (Timeout: ${timeout}ms)`);

    try {
      const response = await axios.post(url, payload, {
        headers,
        timeout,
      });

      const latency = Date.now() - startTime;

      return {
        success: true,
        statusCode: response.status,
        latency,
        data: response.data,
      };
    } catch (error) {
      const latency = Date.now() - startTime;
      let errorMessage = error.message;
      let statusCode = 500;
      let errorResponseData = null;

      if (error.response) {
        statusCode = error.response.status;
        errorResponseData = error.response.data;
        errorMessage = `Vendor returned error status: ${statusCode}`;
      } else if (error.code === 'ECONNABORTED') {
        statusCode = 504; // Gateway Timeout
        errorMessage = `Vendor request timed out after ${timeout}ms.`;
      } else if (error.request) {
        statusCode = 503; // Service Unavailable
        errorMessage = 'No response received from vendor endpoint.';
      }

      logger.warn(`VendorClient: Invocation failed for [${vendor.name}] -> ${errorMessage}`);

      return {
        success: false,
        statusCode,
        latency,
        error: errorMessage,
        data: errorResponseData,
      };
    }
  }
}

export default new VendorClient();
