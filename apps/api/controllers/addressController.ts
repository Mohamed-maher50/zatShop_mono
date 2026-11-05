import type { RequestHandler } from "express";
import asyncHandler from "express-async-handler";

import User from "../models/userModel.js";
import { ApiError } from "../utils/apiError.js";

// @desc      Add address to user addresses
// @route     POST /api/v1/addresses
// @access    Private/User
export const addAddressToUser: RequestHandler = asyncHandler(
  async (req, res, next) => {
    const user = await User.findById(req.user!._id);
    if (!user) {
      next(new ApiError("User not found", 404));
      return;
    }

    const isDefault =
      req.body.isDefault === true || user.addresses.length === 0;
    if (isDefault) {
      user.addresses.forEach((address) => {
        address.isDefault = false;
      });
    }
    user.addresses.push({ ...req.body, isDefault });
    await user.save();

    res.status(200).json({
      status: "success",
      message: "Address added successfully",
      data: user.addresses,
    });
  },
);

// @desc      Remove address from addresses list
// @route     DELETE /api/v1/addresses/:addressId
// @access    Private/User
export const removeAddress: RequestHandler<{ addressId: string }> =
  asyncHandler(async (req, res, next) => {
    const { addressId } = req.params;
    const user = await User.findById(req.user!._id);
    const address = user?.addresses.id(addressId);
    if (!user || !address) {
      next(new ApiError("Address not found", 404));
      return;
    }

    const removedDefault = address.isDefault === true;
    user.addresses.pull(addressId);
    if (removedDefault && user.addresses.length > 0) {
      user.addresses[0]!.isDefault = true;
    }
    await user.save();

    res.status(200).json({
      status: "success",
      message: "Address removed successfully",
      data: user.addresses,
    });
  });

// @desc      Update address from addresses list
// @route     PUT /api/v1/addresses/:addressId
// @access    Private/User
export const updateAddress: RequestHandler<{ addressId: string }> =
  asyncHandler(async (req, res, next) => {
    const user = await User.findById(req.user!._id);
    const address = user?.addresses.id(req.params.addressId);
    if (!user || !address) {
      next(new ApiError("Address not found", 404));
      return;
    }

    if (req.body.isDefault === true) {
      user.addresses.forEach((item) => {
        item.isDefault = item.id === address.id;
      });
    }
    address.set(req.body);
    await user.save();

    res.status(200).json({
      status: "success",
      message: "Address updated successfully",
      data: user.addresses,
    });
  });

// @desc      Get specific address from addresses list
// @route     GET /api/v1/addresses/:addressId
// @access    Private/User
export const getAddress: RequestHandler<{ addressId: string }> = asyncHandler(
  async (req, res, _next) => {
    const user = await User.findById(req.user!._id);

    const address = user?.addresses?.id(req.params.addressId);

    res.status(200).json({
      status: "success",
      data: address,
    });
  },
);

// @desc      Get logged user addresses
// @route     GET /api/v1/addresses
// @access    Private/User
export const myAddresses: RequestHandler = asyncHandler(
  async (req, res, _next) => {
    const user = await User.findById(req.user!._id)
      .select("addresses")
      .populate("addresses");

    res.status(200).json({
      results: user?.addresses?.length,
      status: "success",
      data: user?.addresses,
    });
  },
);
