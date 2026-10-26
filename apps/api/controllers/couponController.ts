import type { UpdateCouponInput } from "@repo/zod";
import type { RequestHandler } from "express";

import { createCouponSchema } from "@repo/zod";
import asyncHandler from "express-async-handler";
import { Error as MongooseError } from "mongoose";

import { CouponModel } from "../models/couponModel.js";
import { ApiError } from "../utils/apiError.js";
import * as factory from "./handlersFactory.js";

// @desc      Get all coupons
// @route     GET /api/v1/coupons
// @access    Private/Admin/Manager
export const getCoupons = factory.getAll(CouponModel);

// @desc      Get specific coupon by id
// @route     GET /api/v1/coupons/:id
// @access    Private/Admin/Manager
export const getCoupon = factory.getOne(CouponModel);

// @desc      Create coupon
// @route     POST /api/v1/coupons
// @access    Private/Admin/Manager
export const createCoupon = factory.createOne(CouponModel);

// @desc      Update coupon
// @route     PUT /api/v1/coupons/:id
// @access    Private/Admin/Manager
export const updateCoupon: RequestHandler<
  { id: string },
  unknown,
  UpdateCouponInput
> = asyncHandler(async (req, res) => {
  const coupon = await CouponModel.findById(req.params.id);
  if (!coupon)
    throw new ApiError(`No document found for this id: ${req.params.id}`, 404);

  // Validate the complete proposed state before writing anything to MongoDB.
  const input = createCouponSchema.parse({
    ...coupon.toObject(),
    expire: coupon.expire.toISOString(),
    ...req.body,
  });
  coupon.set(input);
  try {
    await coupon.save();
  } catch (error) {
    if (error instanceof MongooseError.VersionError) {
      throw new ApiError(
        "The coupon changed during this update. Please reload and try again.",
        409,
      );
    }
    throw error;
  }
  res.status(200).json({ data: coupon });
});

// @desc     Delete coupon
// @route    DELETE /api/v1/coupons/:id
// @access   Private/Admin/Manager
export const deleteCoupon = factory.deleteOne(CouponModel);
