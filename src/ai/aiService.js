import axios from 'axios';
import Joi from 'joi';
import { env } from '../config/env.js';
import { logger } from '../config/logger.js';
import { CAPABILITIES } from '../constants/capabilities.js';
import { ROUTING_STRATEGIES } from '../constants/routingStrategies.js';
import {
  getGenerateConfigPrompt,
  getExplainRoutingPrompt,
  getRecommendStrategyPrompt,
} from './promptTemplates.js';
import ApiError from '../utils/apiError.js';
import { STATUS_CODES } from '../constants/statusCodes.js';

// Joi Schema to validate Gemini configuration outputs
const generatedConfigValidationSchema = Joi.object({
  activeStrategy: Joi.string()
    .valid(...Object.values(ROUTING_STRATEGIES))
    .required(),
  priorityOrder: Joi.array().items(Joi.string()).default([]),
  weightedDistribution: Joi.object().pattern(Joi.string(), Joi.number()).default({}),
  latencyThreshold: Joi.number().min(0).default(2000),
  errorThreshold: Joi.number().min(0).default(5),
  retryCount: Joi.number().min(0).default(3),
  retryDelay: Joi.number().min(0).default(1000),
  timeoutOverride: Joi.number().min(0).default(5000),
  fallbackVendors: Joi.array().items(Joi.string()).default([]),
  healthThreshold: Joi.number().min(0).max(100).default(90),
  isActive: Joi.boolean().default(true),
});

/**
 * Service orchestrating AI-powered routing tasks utilizing Google Gemini API.
 */
class AIService {
  /**
   * Helper to dispatch API requests to Google Gemini.
   * 
   * @param {string} prompt - Raw instruction prompt
   * @param {boolean} [expectJson=false] - Configure response MIME type to application/json
   * @returns {Promise<string>} Gemini output text
   */
  async callGemini(prompt, expectJson = false) {
    const apiKey = env.geminiApiKey;
    if (!apiKey) {
      logger.warn('Gemini API key is not configured in the environment. Falling back to mock AI responses.');
      return this.getMockResponse(prompt, expectJson);
    }

    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;

    const payload = {
      contents: [
        {
          parts: [
            {
              text: prompt,
            },
          ],
        },
      ],
      generationConfig: expectJson
        ? {
            responseMimeType: 'application/json',
          }
        : {},
    };

    try {
      const response = await axios.post(url, payload, {
        headers: {
          'Content-Type': 'application/json',
        },
        timeout: 10000, // 10s timeout
      });

      const candidate = response.data?.candidates?.[0];
      const text = candidate?.content?.parts?.[0]?.text;

      if (!text) {
        throw new Error('Gemini API candidate response body parts are empty.');
      }

      return text.trim();
    } catch (err) {
      logger.error(`AIService: Google Gemini API error -> ${err.message}`);
      throw new ApiError(
        STATUS_CODES.BAD_GATEWAY,
        `Gemini AI gateway transaction failed: ${err.message}`
      );
    }
  }

  /**
   * Generates a routing configuration JSON object from a natural language instruction.
   * 
   * @param {string} instruction - User plain English instruction
   * @returns {Promise<object>} Joi-validated configuration JSON
   */
  async generateConfig(instruction) {
    const prompt = getGenerateConfigPrompt(
      instruction,
      Object.values(CAPABILITIES),
      Object.values(ROUTING_STRATEGIES)
    );

    const responseText = await this.callGemini(prompt, true);

    try {
      const parsedConfig = JSON.parse(responseText);

      // Validate the parsed config schema against Joi requirements
      const { value, error } = generatedConfigValidationSchema.validate(parsedConfig, {
        abortEarly: false,
        stripUnknown: true,
      });

      if (error) {
        logger.error(`AIService: Gemini generated invalid configuration schema: ${error.message}`);
        throw new ApiError(
          STATUS_CODES.BAD_GATEWAY,
          'Gemini generated configuration failed system validation checks.',
          error.details.map((d) => ({ field: d.path.join('.'), message: d.message }))
        );
      }

      return value;
    } catch (err) {
      if (err instanceof ApiError) throw err;
      logger.error(`AIService: JSON parsing of config failed -> ${responseText}`);
      throw new ApiError(
        STATUS_CODES.BAD_GATEWAY,
        'Gemini returned malformed or non-parseable JSON configuration.'
      );
    }
  }

  /**
   * Generates a concise audit summary explaining a routing decision.
   * 
   * @param {object} params - Vendor used, strategy applied, latency, retry counts, system details
   * @returns {Promise<object>} Concise explanation wrapper
   */
  async explainRouting(params) {
    const { selectedVendor, routingStrategy, routingReason, latency, retryCount } = params;
    const prompt = getExplainRoutingPrompt(
      selectedVendor,
      routingStrategy,
      routingReason,
      latency,
      retryCount
    );

    const text = await this.callGemini(prompt, false);
    return { explanation: text };
  }

  /**
   * Recommends the best strategy for a capability based on current vendor metrics.
   * 
   * @param {Array<object>} vendorMetrics - Historical stats (latency, availability, success counts)
   * @returns {Promise<object>} Recommendation wrapper
   */
  async recommendStrategy(vendorMetrics) {
    const prompt = getRecommendStrategyPrompt(vendorMetrics, Object.values(ROUTING_STRATEGIES));
    const responseText = await this.callGemini(prompt, true);

    try {
      const parsed = JSON.parse(responseText);
      
      // Simple validation check
      if (!parsed.recommendedStrategy || !parsed.explanation) {
        throw new Error('Response JSON is missing recommendedStrategy or explanation.');
      }

      return parsed;
    } catch (err) {
      logger.error(`AIService: JSON parsing of recommendation failed -> ${responseText}`);
      throw new ApiError(
        STATUS_CODES.BAD_GATEWAY,
        'Gemini returned malformed recommendation response.'
      );
    }
  }

  /**
   * Mock responses fallback in case GEMINI_API_KEY is not defined in .env.
   */
  getMockResponse(prompt, expectJson) {
    logger.info('AIService: Generating mock response (Gemini API key is unconfigured)');
    if (expectJson) {
      if (prompt.includes('RoutingConfiguration')) {
        return JSON.stringify({
          activeStrategy: 'WEIGHTED',
          priorityOrder: ['VendorA', 'VendorB', 'VendorC'],
          weightedDistribution: {
            VendorA: 70,
            VendorB: 30,
            VendorC: 0
          },
          latencyThreshold: 2000,
          errorThreshold: 5,
          retryCount: 3,
          retryDelay: 1000,
          timeoutOverride: 5000,
          fallbackVendors: ['VendorC'],
          healthThreshold: 90,
          isActive: true
        });
      } else {
        // Assume strategy recommendation
        return JSON.stringify({
          recommendedStrategy: 'LowestLatency',
          explanation: 'Mock Advisor: LowestLatency is recommended because Vendor A exhibits low latencies on average, while Vendor B acts as a highly stable fallback.'
        });
      }
    } else {
      // Explain routing
      return 'Vendor B was selected because Vendor A timed out. Vendor B currently has a stable connection and completed the transaction in 150ms.';
    }
  }
}

export default new AIService();
export { AIService };
