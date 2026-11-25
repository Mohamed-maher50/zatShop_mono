import * as factory from "./handlersFactory.js";
import { GovernmentModel } from "../models/governmentModel.js";
import { listLocations } from "./locationList.js";

// @desc      Get all coupons
// @route     GET /api/v1/coupons
// @access    Private/Admin/Manager
export const getGovernments = listLocations(GovernmentModel);

// @desc      Get specific coupon by id
// @route     GET /api/v1/coupons/:id
// @access    Private/Admin/Manager
export const getGovernment = factory.getOne(GovernmentModel);

// @desc      Create coupon
// @route     POST /api/v1/coupons
// @access    Private/Admin/Manager
export const createGovernment = factory.createOne(GovernmentModel);

// @desc      Update coupon
// @route     PATCH /api/v1/coupons/:id
// @access    Private/Admin/Manager
export const updateGovernment = factory.updateOne(GovernmentModel);

// @desc     Delete coupon
// @route    DELETE /api/v1/coupons/:id
// @access   Private/Admin/Manager
export const deleteGovernment = factory.deleteOne(GovernmentModel);
