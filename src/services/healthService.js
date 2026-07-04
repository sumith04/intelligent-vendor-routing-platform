import mongoose from 'mongoose';

/**
 * Service to execute self-diagnostic health checks.
 */
class HealthService {
  /**
   * Evaluates application readiness and backing data-store connectivity.
   * 
   * @returns {Promise<object>} Diagnostic details containing status and timestamps
   */
  async checkHealth() {
    const dbState = mongoose.connection.readyState;
    let dbStatus = 'DOWN';

    // readyState mappings: 0 = disconnected, 1 = connected, 2 = connecting, 3 = disconnecting
    switch (dbState) {
      case 1:
        dbStatus = 'UP';
        break;
      case 2:
        dbStatus = 'CONNECTING';
        break;
      default:
        dbStatus = 'DOWN';
    }

    const isSystemUp = dbStatus === 'UP';

    return {
      status: isSystemUp ? 'UP' : 'DEGRADED',
      time: new Date().toISOString(),
      details: {
        database: dbStatus,
        server: 'UP',
        uptimeSeconds: process.uptime(),
      },
    };
  }
}

export default new HealthService();
