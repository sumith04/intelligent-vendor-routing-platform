import routingService from '../services/routingService.js';
import { sendSuccess } from '../utils/responseHelper.js';
import asyncHandler from '../middleware/asyncHandler.js';
import { STATUS_CODES } from '../constants/statusCodes.js';
import Vendor from '../models/vendor.js';
import RoutingLog from '../models/routingLog.js';

/**
 * Controller handling verification transaction routing requests.
 */
export const routeVerification = asyncHandler(async (req, res) => {
  // Delegate the validation-cleansed req.body payload to the routing service
  const result = await routingService.routeVerification(req.body);

  // Return the standardized JSON response using the existing success helper
  return sendSuccess(res, 'Verification routing completed.', result, STATUS_CODES.OK);
});

/**
 * Controller returning dynamic vendor metrics statistics.
 */
export const getVendorMetrics = asyncHandler(async (req, res) => {
  const vendors = await Vendor.find({});

  const mappedVendors = vendors.map((v) => ({
    name: v.name,
    capabilities: v.capabilities,
    priority: v.priority,
    weight: v.weight,
    averageLatency: v.averageLatency,
    minimumLatency: v.minLatency,
    maximumLatency: v.maxLatency,
    successCount: v.successCount,
    failureCount: v.failureCount,
    totalRequests: v.totalRequests,
    availability: v.availability,
    healthScore: v.healthScore,
    healthStatus: v.healthStatus,
    activeStatus: v.activeStatus,
    lastUsed: v.lastUsed,
  }));

  const totalVendors = vendors.length;
  const healthyVendors = vendors.filter((v) => v.healthStatus === 'HEALTHY').length;
  const unhealthyVendors = vendors.filter((v) => v.healthStatus === 'UNHEALTHY').length;
  const totalRequestsServed = vendors.reduce((sum, v) => sum + (v.totalRequests ?? 0), 0);

  const responseData = {
    vendors: mappedVendors,
    summary: {
      totalVendors,
      healthyVendors,
      unhealthyVendors,
      totalRequestsServed,
    },
  };

  return sendSuccess(res, 'Vendor metrics retrieved successfully.', responseData, STATUS_CODES.OK);
});

/**
 * Controller returning historical routing log audits.
 */
export const getRoutingLogs = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, vendor, strategy, status } = req.query;

  const filter = {};
  if (vendor) {
    filter.selectedVendor = vendor;
  }
  if (strategy) {
    filter.selectedStrategy = strategy;
  }
  if (status) {
    filter.status = status.toUpperCase();
  }

  const skip = (Math.max(1, Number(page)) - 1) * Number(limit);
  const limitCount = Number(limit);

  const [logs, total] = await Promise.all([
    RoutingLog.find(filter)
      .sort({ requestTimestamp: -1 })
      .skip(skip)
      .limit(limitCount),
    RoutingLog.countDocuments(filter),
  ]);

  const mappedLogs = logs.map((log) => ({
    requestTimestamp: log.requestTimestamp,
    capability: log.incomingRequest?.capability ?? 'UNKNOWN',
    selectedVendor: log.selectedVendor,
    routingStrategy: log.selectedStrategy,
    routingReason: log.routingReason,
    latency: log.latency,
    retryCount: log.retryCount,
    finalStatus: log.status,
    success: log.status === 'SUCCESS',
  }));

  const responseData = {
    logs: mappedLogs,
    pagination: {
      totalItems: total,
      totalPages: Math.ceil(total / limitCount),
      currentPage: Number(page),
      itemsPerPage: limitCount,
    },
  };

  return sendSuccess(res, 'Routing logs retrieved successfully.', responseData, STATUS_CODES.OK);
});

export default {
  routeVerification,
  getVendorMetrics,
  getRoutingLogs,
};

/**
 * @swagger
 * /route:
 *   post:
 *     summary: Route verification transaction
 *     description: Dynamically routes client verification payloads (e.g. PAN, Aadhaar) to the best vendor using configured strategies, retries, and latency optimizations.
 *     tags: [Routing Engine]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - capability
 *               - payload
 *             properties:
 *               capability:
 *                 type: string
 *                 enum: [PAN_VERIFICATION, AADHAAR_OKYC, OCR, FACE_MATCH, BANK_ACCOUNT_VERIFICATION, PASSPORT_VERIFICATION]
 *                 example: PAN_VERIFICATION
 *               payload:
 *                 type: object
 *                 description: KYC parameter data matching the vendor capability requirement
 *                 example: { "panNumber": "ABCDE1234F", "name": "John Doe" }
 *               requirements:
 *                 type: object
 *                 description: Runtime filters or constraints overrides
 *                 example: { "maxLatencyMs": 3000 }
 *               routingConfiguration:
 *                 type: object
 *                 description: Temporary strategy overrides for testing
 *                 properties:
 *                   activeStrategy:
 *                     type: string
 *                     enum: [PRIORITY, WEIGHTED, ROUND_ROBIN, LOWEST_LATENCY, FAILOVER, HEALTH_BASED]
 *                     example: LOWEST_LATENCY
 *     responses:
 *       200:
 *         description: Transaction routed successfully.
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
 *                   example: Verification routing completed.
 *                 data:
 *                   type: object
 *                   properties:
 *                     status:
 *                       type: string
 *                       example: SUCCESS
 *                     vendorUsed:
 *                       type: string
 *                       example: VendorB
 *                     routingStrategy:
 *                       type: string
 *                       example: LOWEST_LATENCY
 *                     routingReason:
 *                       type: string
 *                       example: Vendor [VendorB] successfully routed via LOWEST_LATENCY.
 *                     latency:
 *                       type: integer
 *                       example: 154
 *                     retryCount:
 *                       type: integer
 *                       example: 0
 *                     response:
 *                       type: object
 *                       example: { "success": true, "vendor": "VendorB", "message": "Stable verification completed." }
 *       400:
 *         description: Bad request or validation failure.
 *       503:
 *         description: No active vendors available to fulfill capability.
 * 
 * /vendor-metrics:
 *   get:
 *     summary: Retrieve vendor performance metrics
 *     description: Returns aggregated historical data and health statuses of all registered verification vendors.
 *     tags: [Routing Engine]
 *     responses:
 *       200:
 *         description: Metrics retrieved successfully.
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
 *                   example: Vendor metrics retrieved successfully.
 *                 data:
 *                   type: object
 *                   properties:
 *                     vendors:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           name:
 *                             type: string
 *                           capabilities:
 *                             type: array
 *                             items:
 *                               type: string
 *                           priority:
 *                             type: integer
 *                           weight:
 *                             type: integer
 *                           averageLatency:
 *                             type: number
 *                           minimumLatency:
 *                             type: number
 *                           maximumLatency:
 *                             type: number
 *                           successCount:
 *                             type: integer
 *                           failureCount:
 *                             type: integer
 *                           totalRequests:
 *                             type: integer
 *                           availability:
 *                             type: number
 *                           healthScore:
 *                             type: number
 *                           healthStatus:
 *                             type: string
 *                           activeStatus:
 *                             type: string
 *                           lastUsed:
 *                             type: string
 *                     summary:
 *                       type: object
 *                       properties:
 *                         totalVendors:
 *                           type: integer
 *                         healthyVendors:
 *                           type: integer
 *                         unhealthyVendors:
 *                           type: integer
 *                         totalRequestsServed:
 *                           type: integer
 * 
 * /routing-logs:
 *   get:
 *     summary: Retrieve transaction routing logs
 *     description: Queries, filters, and paginates execution path details of recent transactions.
 *     tags: [Routing Engine]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *       - in: query
 *         name: vendor
 *         schema:
 *           type: string
 *         description: Filter by selected vendor name
 *       - in: query
 *         name: strategy
 *         schema:
 *           type: string
 *         description: Filter by routing strategy name
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [SUCCESS, FAILED]
 *         description: Filter by final transaction status
 *     responses:
 *       200:
 *         description: Routing logs retrieved successfully.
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
 *                   example: Routing logs retrieved successfully.
 *                 data:
 *                   type: object
 *                   properties:
 *                     logs:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           requestTimestamp:
 *                             type: string
 *                           capability:
 *                             type: string
 *                           selectedVendor:
 *                             type: string
 *                           routingStrategy:
 *                             type: string
 *                           routingReason:
 *                             type: string
 *                           latency:
 *                             type: integer
 *                           retryCount:
 *                             type: integer
 *                           finalStatus:
 *                             type: string
 *                           success:
 *                             type: boolean
 *                     pagination:
 *                       type: object
 *                       properties:
 *                         totalItems:
 *                           type: integer
 *                         totalPages:
 *                           type: integer
 *                         currentPage:
 *                           type: integer
 *                         itemsPerPage:
 *                           type: integer
 */
