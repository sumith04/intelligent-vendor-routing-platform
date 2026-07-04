import vendorService from '../services/vendorService.js';
import { sendSuccess } from '../utils/responseHelper.js';
import asyncHandler from '../middleware/asyncHandler.js';
import { STATUS_CODES } from '../constants/statusCodes.js';

/**
 * @swagger
 * components:
 *   schemas:
 *     Vendor:
 *       type: object
 *       required:
 *         - name
 *         - displayName
 *         - capabilities
 *         - priority
 *         - weight
 *         - costPerRequest
 *         - timeout
 *         - rateLimitPerMinute
 *         - baseUrl
 *       properties:
 *         id:
 *           type: string
 *           description: Unique MongoDB ObjectId
 *           example: 60d21b4667d0d8992e610c85
 *         name:
 *           type: string
 *           description: Unique identifier name for routing rules
 *           example: signzy-pan-ocr
 *         displayName:
 *           type: string
 *           description: Human-readable display label
 *           example: Signzy PAN Card OCR
 *         description:
 *           type: string
 *           description: Short description of the service
 *           example: Vendor providing instant PAN verification and details extraction
 *         capabilities:
 *           type: array
 *           items:
 *             type: string
 *             enum: [PAN_VERIFICATION, AADHAAR_OKYC, OCR, FACE_MATCH, BANK_ACCOUNT_VERIFICATION, PASSPORT_VERIFICATION]
 *           example: ["PAN_VERIFICATION", "OCR"]
 *         priority:
 *           type: integer
 *           description: Positive routing priority value (lower value = higher priority)
 *           example: 1
 *         weight:
 *           type: integer
 *           description: Route weight percentage distribution (1-100)
 *           example: 75
 *         costPerRequest:
 *           type: number
 *           description: Charge rate per transactional query execution
 *           example: 1.25
 *         timeout:
 *           type: integer
 *           description: API request limit threshold in milliseconds
 *           example: 3000
 *         rateLimitPerMinute:
 *           type: integer
 *           description: Maximum allowed query hits per minute window
 *           example: 120
 *         currentRequestCount:
 *           type: integer
 *           description: Tracked calls in the current period
 *           example: 0
 *         supportedFeatures:
 *           type: array
 *           items:
 *             type: string
 *           example: ["pdf_source", "json_ocr"]
 *         baseUrl:
 *           type: string
 *           description: Host endpoint for API queries
 *           example: https://api.signzy.mock/v1
 *         headers:
 *           type: object
 *           description: Key-values for custom request headers
 *           example: { "x-partner-id": "signzy_partner" }
 *         authType:
 *           type: string
 *           enum: [API_KEY, BEARER_TOKEN, BASIC, NONE]
 *           example: API_KEY
 *         authCredentials:
 *           type: object
 *           description: Cryptographic keys or parameters mapping
 *           example: { "apiKey": "xyz_key_secret_123" }
 *         averageLatency:
 *           type: number
 *           description: Running historical response latency in milliseconds
 *           example: 120
 *         successCount:
 *           type: integer
 *           description: Verified successful queries
 *           example: 0
 *         failureCount:
 *           type: integer
 *           description: Blocked/failed query counts
 *           example: 0
 *         availability:
 *           type: number
 *           description: Running uptime percentile score
 *           example: 100
 *         healthStatus:
 *           type: string
 *           enum: [HEALTHY, UNHEALTHY]
 *           example: HEALTHY
 *         activeStatus:
 *           type: string
 *           enum: [ACTIVE, INACTIVE, MAINTENANCE]
 *           example: ACTIVE
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 */

/**
 * Register a new KYC verification vendor.
 * 
 * @swagger
 * /vendors:
 *   post:
 *     summary: Register a new Vendor
 *     description: Creates and saves a new vendor configuration. Enforces unique vendor name rules.
 *     tags: [Vendors]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Vendor'
 *     responses:
 *       201:
 *         description: Vendor registered successfully.
 *       400:
 *         description: Validation failed on body payload.
 *       409:
 *         description: Vendor name already exists.
 */
export const createVendor = asyncHandler(async (req, res) => {
  const vendor = await vendorService.createVendor(req.body);
  return sendSuccess(res, 'Vendor registered successfully.', vendor, STATUS_CODES.CREATED);
});

/**
 * Retrieve vendor details by ID.
 * 
 * @swagger
 * /vendors/{id}:
 *   get:
 *     summary: Retrieve Vendor Details
 *     description: Returns the detailed configurations and status metrics of a specific vendor.
 *     tags: [Vendors]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Vendor Mongoose ObjectId
 *     responses:
 *       200:
 *         description: Vendor details retrieved successfully.
 *       404:
 *         description: Vendor not found.
 */
export const getVendor = asyncHandler(async (req, res) => {
  const vendor = await vendorService.getVendorById(req.params.id);
  return sendSuccess(res, 'Vendor details retrieved successfully.', vendor, STATUS_CODES.OK);
});

/**
 * Update an existing vendor.
 * 
 * @swagger
 * /vendors/{id}:
 *   put:
 *     summary: Update Vendor Configurations
 *     description: Modifies one or more settings of a registered vendor.
 *     tags: [Vendors]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Vendor Mongoose ObjectId
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Vendor'
 *     responses:
 *       200:
 *         description: Vendor details updated successfully.
 *       400:
 *         description: Invalid parameters or formatting.
 *       404:
 *         description: Vendor not found.
 *       409:
 *         description: Name collision with another vendor.
 */
export const updateVendor = asyncHandler(async (req, res) => {
  const vendor = await vendorService.updateVendor(req.params.id, req.body);
  return sendSuccess(res, 'Vendor details updated successfully.', vendor, STATUS_CODES.OK);
});

/**
 * Remove a vendor.
 * 
 * @swagger
 * /vendors/{id}:
 *   delete:
 *     summary: Delete a Vendor
 *     description: Completely removes a vendor record from the routing registry database.
 *     tags: [Vendors]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Vendor Mongoose ObjectId
 *     responses:
 *       200:
 *         description: Vendor removed successfully.
 *       404:
 *         description: Vendor not found.
 */
export const deleteVendor = asyncHandler(async (req, res) => {
  const vendor = await vendorService.deleteVendor(req.params.id);
  return sendSuccess(res, 'Vendor removed successfully.', vendor, STATUS_CODES.OK);
});

/**
 * Enable a vendor.
 * 
 * @swagger
 * /vendors/{id}/enable:
 *   patch:
 *     summary: Enable Vendor
 *     description: Sets the vendor's activeStatus to ACTIVE.
 *     tags: [Vendors]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Vendor Mongoose ObjectId
 *     responses:
 *       200:
 *         description: Vendor enabled successfully.
 *       404:
 *         description: Vendor not found.
 */
export const enableVendor = asyncHandler(async (req, res) => {
  const vendor = await vendorService.enableVendor(req.params.id);
  return sendSuccess(res, 'Vendor enabled successfully.', vendor, STATUS_CODES.OK);
});

/**
 * Disable a vendor.
 * 
 * @swagger
 * /vendors/{id}/disable:
 *   patch:
 *     summary: Disable Vendor
 *     description: Sets the vendor's activeStatus to INACTIVE, pausing any active routing allocations.
 *     tags: [Vendors]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Vendor Mongoose ObjectId
 *     responses:
 *       200:
 *         description: Vendor disabled successfully.
 *       404:
 *         description: Vendor not found.
 */
export const disableVendor = asyncHandler(async (req, res) => {
  const vendor = await vendorService.disableVendor(req.params.id);
  return sendSuccess(res, 'Vendor disabled successfully.', vendor, STATUS_CODES.OK);
});

/**
 * List vendors with pagination, sorting, search, and capability filters.
 * 
 * @swagger
 * /vendors:
 *   get:
 *     summary: List Vendors
 *     description: Returns a paginated and sortable list of verification vendors, with search queries.
 *     tags: [Vendors]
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
 *         name: sortBy
 *         schema:
 *           type: string
 *           default: createdAt
 *       - in: query
 *         name: order
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *           default: desc
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Regex keyword search (name, displayName, description)
 *       - in: query
 *         name: capability
 *         schema:
 *           type: string
 *         description: Match specific capability verification type
 *       - in: query
 *         name: activeStatus
 *         schema:
 *           type: string
 *           enum: [ACTIVE, INACTIVE, MAINTENANCE]
 *     responses:
 *       200:
 *         description: List retrieved successfully.
 */
export const listVendors = asyncHandler(async (req, res) => {
  const { page, limit, sortBy, order, search, capability, activeStatus } = req.query;
  const result = await vendorService.listVendors({
    page: page ? Number(page) : 1,
    limit: limit ? Number(limit) : 10,
    sortBy,
    order,
    search,
    capability,
    activeStatus,
  });
  return sendSuccess(res, 'Vendors list retrieved successfully.', result, STATUS_CODES.OK);
});

export default {
  createVendor,
  getVendor,
  updateVendor,
  deleteVendor,
  enableVendor,
  disableVendor,
  listVendors,
};
