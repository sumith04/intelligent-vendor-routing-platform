import { Router } from 'express';
import swaggerUi from 'swagger-ui-express';
import { swaggerSpec } from '../config/swagger.js';
import healthRoutes from './healthRoutes.js';
import vendorRoutes from './vendorRoutes.js';
import mockVendorRoutes from './mockVendorRoutes.js';
import routingRoutes from './routingRoutes.js';
import aiRoutes from '../ai/aiRoutes.js';

const router = Router();

// 1. API Documentation routes
router.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// 2. Root health API mapping
router.use('/', healthRoutes); // Mounts /health at the root level

// 3. API Version 1 Namespace Router
const v1Router = Router();

// Mount resources under v1 namespace
v1Router.use('/', healthRoutes); // Maps /api/v1/health
v1Router.use('/', vendorRoutes); // Maps /api/v1/vendors and sub-routes
v1Router.use('/', mockVendorRoutes); // Maps /api/v1/mock/vendorA, B, C
v1Router.use('/', routingRoutes); // Maps /api/v1/route
v1Router.use('/', aiRoutes); // Maps /api/v1/ai/...

// Register v1Router namespace prefix
router.use('/api/v1', v1Router);

export default router;
