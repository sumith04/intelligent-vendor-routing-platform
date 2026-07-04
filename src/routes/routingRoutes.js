import { Router } from 'express';
import {
  routeVerification,
  getVendorMetrics,
  getRoutingLogs
} from '../controllers/routingController.js';
import validate from '../middleware/validate.js';
import {
  routingRequestSchema,
  getRoutingLogsQuerySchema
} from '../validators/routingValidator.js';

const router = Router();

// Endpoint for routing dynamic transactions
router.post('/route', validate(routingRequestSchema, 'body'), routeVerification);

// Endpoint for listing vendor performance metrics
router.get('/vendor-metrics', getVendorMetrics);

// Endpoint for auditing routing logs with pagination and filters
router.get('/routing-logs', validate(getRoutingLogsQuerySchema, 'query'), getRoutingLogs);

export default router;
