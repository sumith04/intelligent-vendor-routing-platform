import { logger } from '../config/logger.js';
import Vendor from '../models/vendor.js';
import ApiError from '../utils/apiError.js';
import { STATUS_CODES } from '../constants/statusCodes.js';

/**
 * Service class handling database-level business operations for Vendor management.
 */
class VendorService {
  /**
   * Onboards a new KYC vendor, verifying the uniqueness of the name.
   * 
   * @param {object} vendorData - Attributes for creation
   * @returns {Promise<object>} Saved Vendor model
   */
  async createVendor(vendorData) {
    // Validate duplicate vendor names
    const existing = await Vendor.findOne({ name: vendorData.name });
    if (existing) {
      throw new ApiError(
        STATUS_CODES.CONFLICT,
        `Vendor registration failed. Name '${vendorData.name}' is already in use.`
      );
    }

    const vendor = new Vendor(vendorData);
    const savedVendor = await vendor.save();
    
    logger.info(`Vendor Created: ${savedVendor.name} (${savedVendor._id})`);
    return savedVendor;
  }

  /**
   * Retrieves detail for a single vendor by ID.
   * 
   * @param {string} id - Mongo ID
   * @returns {Promise<object>} Vendor document
   */
  async getVendorById(id) {
    const vendor = await Vendor.findById(id);
    if (!vendor) {
      throw new ApiError(
        STATUS_CODES.NOT_FOUND,
        `Vendor lookup failed. Vendor with ID '${id}' does not exist.`
      );
    }
    return vendor;
  }

  /**
   * Modifies an existing vendor configuration.
   * 
   * @param {string} id - Mongo ID of targeted vendor
   * @param {object} updateData - Data fields to modify
   * @returns {Promise<object>} Modified Vendor document
   */
  async updateVendor(id, updateData) {
    // If name is being updated, verify it doesn't conflict with another vendor
    if (updateData.name) {
      const existing = await Vendor.findOne({ name: updateData.name, _id: { $ne: id } });
      if (existing) {
        throw new ApiError(
          STATUS_CODES.CONFLICT,
          `Vendor update failed. Name '${updateData.name}' is already claimed by another vendor.`
        );
      }
    }

    const vendor = await Vendor.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    });

    if (!vendor) {
      throw new ApiError(
        STATUS_CODES.NOT_FOUND,
        `Vendor update failed. Vendor with ID '${id}' does not exist.`
      );
    }

    logger.info(`Vendor Updated: ${vendor.name} (${vendor._id})`);
    return vendor;
  }

  /**
   * Removes a vendor from the system.
   * 
   * @param {string} id - Mongo ID of targeted vendor
   * @returns {Promise<object>} Deleted Vendor document
   */
  async deleteVendor(id) {
    const vendor = await Vendor.findByIdAndDelete(id);
    if (!vendor) {
      throw new ApiError(
        STATUS_CODES.NOT_FOUND,
        `Vendor deletion failed. Vendor with ID '${id}' does not exist.`
      );
    }

    logger.info(`Vendor Deleted: ${vendor.name} (${vendor._id})`);
    return vendor;
  }

  /**
   * Transition vendor status to ACTIVE.
   * 
   * @param {string} id - Vendor ID
   * @returns {Promise<object>} Updated Vendor
   */
  async enableVendor(id) {
    const vendor = await Vendor.findByIdAndUpdate(
      id,
      { activeStatus: 'ACTIVE' },
      { new: true }
    );
    
    if (!vendor) {
      throw new ApiError(
        STATUS_CODES.NOT_FOUND,
        `Enable request failed. Vendor with ID '${id}' does not exist.`
      );
    }

    logger.info(`Vendor Enabled: ${vendor.name} (${vendor._id})`);
    return vendor;
  }

  /**
   * Transition vendor status to INACTIVE.
   * 
   * @param {string} id - Vendor ID
   * @returns {Promise<object>} Updated Vendor
   */
  async disableVendor(id) {
    const vendor = await Vendor.findByIdAndUpdate(
      id,
      { activeStatus: 'INACTIVE' },
      { new: true }
    );
    
    if (!vendor) {
      throw new ApiError(
        STATUS_CODES.NOT_FOUND,
        `Disable request failed. Vendor with ID '${id}' does not exist.`
      );
    }

    logger.info(`Vendor Disabled: ${vendor.name} (${vendor._id})`);
    return vendor;
  }

  /**
   * List all vendors matching pagination, filtering, searching, and sorting rules.
   * 
   * @param {object} [query={}] - URL Query params
   * @returns {Promise<object>} Paginated list response
   */
  async listVendors(query = {}) {
    const {
      page = 1,
      limit = 10,
      sortBy = 'createdAt',
      order = 'desc',
      search = '',
      capability,
      activeStatus,
    } = query;

    const filter = {};

    // 1. Text Search matching on Name, DisplayName, or Description
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { displayName: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    // 2. Strict capability matching
    if (capability) {
      filter.capabilities = capability;
    }

    // 3. Strict active status matching
    if (activeStatus) {
      filter.activeStatus = activeStatus;
    }

    const sortOrder = order.toLowerCase() === 'asc' ? 1 : -1;
    const skipCount = (Math.max(1, page) - 1) * limit;

    const [vendors, totalCount] = await Promise.all([
      Vendor.find(filter)
        .sort({ [sortBy]: sortOrder })
        .skip(skipCount)
        .limit(Number(limit)),
      Vendor.countDocuments(filter),
    ]);

    return {
      vendors,
      pagination: {
        totalItems: totalCount,
        totalPages: Math.ceil(totalCount / limit),
        currentPage: Number(page),
        itemsPerPage: Number(limit),
      },
    };
  }

  /**
   * Standalone interface helper to search vendors.
   */
  async searchVendors(searchTerm) {
    return this.listVendors({ search: searchTerm });
  }

  /**
   * Standalone interface helper to filter vendors.
   */
  async filterVendors(filters) {
    return this.listVendors(filters);
  }
}

export default new VendorService();
