import Joi from 'joi';
import aiService from './aiService.js';
import Vendor from '../models/vendor.js';
import { sendSuccess } from '../utils/responseHelper.js';
import asyncHandler from '../middleware/asyncHandler.js';
import { STATUS_CODES } from '../constants/statusCodes.js';
import { CAPABILITIES } from '../constants/capabilities.js';
import ApiError from '../utils/apiError.js';

// --- Joi Input Validation Schemas ---

export const generateConfigSchema = Joi.object({
  instruction: Joi.string().min(5).required().messages({
    'any.required': 'Instruction text is required.',
    'string.min': 'Instruction text must be at least 5 characters long.'
  })
});

export const explainRoutingSchema = Joi.object({
  selectedVendor: Joi.string().required().messages({
    'any.required': 'Selected Vendor name is required.'
  }),
  routingStrategy: Joi.string().required().messages({
    'any.required': 'Routing Strategy name is required.'
  }),
  routingReason: Joi.string().allow('').default(''),
  latency: Joi.number().integer().min(0).required().messages({
    'any.required': 'Latency is required.'
  }),
  retryCount: Joi.number().integer().min(0).required().messages({
    'any.required': 'Retry Count is required.'
  })
});

export const recommendStrategySchema = Joi.object({
  capability: Joi.string().valid(...Object.values(CAPABILITIES)).optional(),
  vendorMetrics: Joi.array().items(
    Joi.object({
      name: Joi.string().required(),
      averageLatency: Joi.number().min(0).required(),
      successCount: Joi.number().integer().min(0).required(),
      failureCount: Joi.number().integer().min(0).required(),
      availability: Joi.number().min(0).max(100).required(),
      totalRequests: Joi.number().integer().min(0).required()
    })
  ).optional()
}).xor('capability', 'vendorMetrics').messages({
    'object.xor': 'Must provide either a capability string to fetch db metrics OR a custom vendorMetrics array.'
});

/**
 * Controller class facilitating AI Endpoint interactions.
 */
class AIController {
  /**
   * Translates plain English instructions into RoutingConfiguration JSON.
   */
  generateConfig = asyncHandler(async (req, res) => {
    const { instruction } = req.body;
    const configPreview = await aiService.generateConfig(instruction);
    return sendSuccess(res, 'AI configuration preview generated successfully.', configPreview, STATUS_CODES.OK);
  });

  /**
   * Generates a concise summary explaining a routing choice.
   */
  explainRouting = asyncHandler(async (req, res) => {
    const explanation = await aiService.explainRouting(req.body);
    return sendSuccess(res, 'Routing decision explanation generated successfully.', explanation, STATUS_CODES.OK);
  });

  /**
   * Recommends the optimal strategy based on database stats or posted metrics.
   */
  recommendStrategy = asyncHandler(async (req, res) => {
    const { capability, vendorMetrics } = req.body;
    let metricsToEvaluate = vendorMetrics;

    if (capability) {
      // Query database vendors and map their current metric profiles
      const vendors = await Vendor.find({ capabilities: capability });
      if (!vendors || vendors.length === 0) {
        throw new ApiError(
          STATUS_CODES.BAD_REQUEST,
          `No registered vendors found supporting capability: ${capability}. Cannot run metrics recommendation.`
        );
      }

      metricsToEvaluate = vendors.map((v) => ({
        name: v.name,
        averageLatency: v.averageLatency ?? 0,
        successCount: v.successCount ?? 0,
        failureCount: v.failureCount ?? 0,
        availability: v.availability ?? 100,
        totalRequests: v.totalRequests ?? 0
      }));
    }

    const recommendation = await aiService.recommendStrategy(metricsToEvaluate);
    return sendSuccess(res, 'Strategy recommendation completed.', recommendation, STATUS_CODES.OK);
  });
}

export default new AIController();

/**
 * @swagger
 * /ai/generate-config:
 *   post:
 *     summary: Parse plain English into RoutingConfiguration
 *     description: Converts natural language instructions (e.g. "Use Vendor A for 70% traffic and Vendor B for 30%") into valid RoutingConfiguration schemas.
 *     tags: [Agentic AI Bonus]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - instruction
 *             properties:
 *               instruction:
 *                 type: string
 *                 example: "Use Vendor A for 70% traffic, Vendor B for 30%, and switch to Vendor C if Vendor A latency exceeds 2 seconds or the error rate goes above 5%."
 *     responses:
 *       200:
 *         description: Configuration preview JSON generated successfully.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: AI configuration preview generated successfully.
 *                 data:
 *                   type: object
 *                   properties:
 *                     activeStrategy:
 *                       type: string
 *                       example: WEIGHTED
 *                     priorityOrder:
 *                       type: array
 *                       items:
 *                         type: string
 *                       example: ["VendorA", "VendorB", "VendorC"]
 *                     weightedDistribution:
 *                       type: object
 *                       example: { "VendorA": 70, "VendorB": 30, "VendorC": 0 }
 *                     latencyThreshold:
 *                       type: integer
 *                       example: 2000
 *                     errorThreshold:
 *                       type: integer
 *                       example: 5
 *                     retryCount:
 *                       type: integer
 *                       example: 3
 *                     fallbackVendors:
 *                       type: array
 *                       items:
 *                         type: string
 *                       example: ["VendorC"]
 * 
 * /ai/explain-routing:
 *   post:
 *     summary: Explain a vendor routing decision
 *     description: Generates a short, audit-ready natural language explanation describing why a transaction resolved to a vendor.
 *     tags: [Agentic AI Bonus]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - selectedVendor
 *               - routingStrategy
 *               - latency
 *               - retryCount
 *             properties:
 *               selectedVendor:
 *                 type: string
 *                 example: VendorB
 *               routingStrategy:
 *                 type: string
 *                 example: LowestLatency
 *               routingReason:
 *                 type: string
 *                 example: Vendor A exceeded latency threshold.
 *               latency:
 *                 type: integer
 *                 example: 612
 *               retryCount:
 *                 type: integer
 *                 example: 0
 *     responses:
 *       200:
 *         description: Decision explanation returned.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     explanation:
 *                       type: string
 *                       example: "Vendor B was selected because Vendor A exceeded the configured latency threshold. Vendor B currently has the lowest average response time among all healthy vendors."
 * 
 * /ai/recommend-strategy:
 *   post:
 *     summary: Recommend the optimal routing strategy
 *     description: Analyzes vendor metrics and advises on the best selection algorithm.
 *     tags: [Agentic AI Bonus]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               capability:
 *                 type: string
 *                 example: PAN_VERIFICATION
 *               vendorMetrics:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     name:
 *                       type: string
 *                     averageLatency:
 *                       type: number
 *                     successCount:
 *                       type: integer
 *                     failureCount:
 *                       type: integer
 *                     availability:
 *                       type: number
 *                     totalRequests:
 *                       type: integer
 *     responses:
 *       200:
 *         description: Advisory strategy recommended.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     recommendedStrategy:
 *                       type: string
 *                       example: LowestLatency
 *                     explanation:
 *                       type: string
 *                       example: LowestLatency is recommended because Vendor A exhibits low latencies on average, while Vendor B acts as a highly stable fallback.
 */
