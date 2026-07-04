import { Router } from 'express';
import {
  createVendor,
  getVendor,
  updateVendor,
  deleteVendor,
  enableVendor,
  disableVendor,
  listVendors,
} from '../controllers/vendorController.js';
import validate from '../middleware/validate.js';
import {
  createVendorSchema,
  updateVendorSchema,
  vendorIdSchema,
} from '../validators/vendorValidator.js';

const router = Router();

// Register a new KYC verification vendor
router.post('/vendors', validate(createVendorSchema, 'body'), createVendor);

// List, paginate, search, and filter vendors
router.get('/vendors', listVendors);

// Retrieve details for a single vendor by Mongo ID
router.get('/vendors/:id', validate(vendorIdSchema, 'params'), getVendor);

// Modify vendor configurations
router.put(
  '/vendors/:id',
  validate(vendorIdSchema, 'params'),
  validate(updateVendorSchema, 'body'),
  updateVendor
);

// Delete vendor from platform registry
router.delete('/vendors/:id', validate(vendorIdSchema, 'params'), deleteVendor);

// Enable vendor operations
router.patch('/vendors/:id/enable', validate(vendorIdSchema, 'params'), enableVendor);

// Disable vendor operations
router.patch('/vendors/:id/disable', validate(vendorIdSchema, 'params'), disableVendor);

export default router;
