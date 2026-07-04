/**
 * System-wide configurations, defaults, timeouts, and thresholds.
 */
export const APP_CONSTANTS = {
  SYSTEM_NAME: 'Intelligent Vendor Routing Platform',
  DEFAULT_VENDOR_TIMEOUT_MS: 5000,
  DEFAULT_MAX_RETRIES: 3,
  DEFAULT_CACHING_TTL_SECONDS: 300,
  CIRCUIT_BREAKER: {
    FAILURE_THRESHOLD: 5,
    RESET_TIMEOUT_MS: 30000, // 30 seconds
    HALF_OPEN_MAX_REQUESTS: 3,
  },
};

export default APP_CONSTANTS;
