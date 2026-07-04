import { Router } from 'express';
import aiController, {
  generateConfigSchema,
  explainRoutingSchema,
  recommendStrategySchema,
} from './aiController.js';
import validate from '../middleware/validate.js';

const router = Router();

// Endpoint to translate plain English instruction to config preview
router.post(
  '/ai/generate-config',
  validate(generateConfigSchema, 'body'),
  aiController.generateConfig
);

// Endpoint to explain a routing decision
router.post(
  '/ai/explain-routing',
  validate(explainRoutingSchema, 'body'),
  aiController.explainRouting
);

// Endpoint to recommend the best strategy based on vendor metrics
router.post(
  '/ai/recommend-strategy',
  validate(recommendStrategySchema, 'body'),
  aiController.recommendStrategy
);

export default router;
