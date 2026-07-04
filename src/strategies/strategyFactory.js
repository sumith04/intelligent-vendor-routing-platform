import PriorityStrategy from './priorityStrategy.js';
import WeightedStrategy from './weightedStrategy.js';
import RoundRobinStrategy from './roundRobinStrategy.js';
import LowestLatencyStrategy from './lowestLatencyStrategy.js';
import FailoverStrategy from './failoverStrategy.js';
import HealthBasedStrategy from './healthBasedStrategy.js';

/**
 * Factory class to retrieve pre-instantiated routing strategies.
 */
class StrategyFactory {
  constructor() {
    this.strategies = {
      PRIORITY: new PriorityStrategy(),
      WEIGHTED: new WeightedStrategy(),
      ROUND_ROBIN: new RoundRobinStrategy(),
      LOWEST_LATENCY: new LowestLatencyStrategy(),
      FAILOVER: new FailoverStrategy(),
      HEALTH_BASED: new HealthBasedStrategy(),
    };
  }

  /**
   * Resolves the strategy instance corresponding to the strategy name.
   * 
   * @param {string} name - Name of the routing strategy
   * @returns {object} The corresponding routing strategy instance
   */
  getStrategy(name) {
    const strategyName = name ? name.toUpperCase().replace('-', '_') : 'PRIORITY';
    const strategy = this.strategies[strategyName];

    if (!strategy) {
      throw new Error(`Routing strategy '${name}' is not supported by the platform.`);
    }

    return strategy;
  }
}

export default new StrategyFactory();
export { StrategyFactory };
