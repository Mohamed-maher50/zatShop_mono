import type { RequestHandler } from "express";
import asyncHandler from "express-async-handler";
import User from "../models/userModel.js";

// @desc      Add address to user addresses
// @route     POST /api/v1/addresses
// @access    Private/User
export const addAddressToUser: RequestHandler = asyncHandler(
  async (req, res, _next) => {
    const user = await User.findByIdAndUpdate(
      req.user!._id,
      {
        $addToSet: { addresses: req.body },
      },
      { new: true },
    );

    res.status(200).json({
      status: "success",
      message: "Address added successfully",
      data: user?.addresses,
    });
  },
);

// @desc      Remove address from addresses list
// @route     DELETE /api/v1/addresses/:addressId
// @access    Private/User
export const removeAddress: RequestHandler<{ addressId: string }> =
  asyncHandler(async (req, res, _next) => {
    const { addressId } = req.params;

    const user = await User.findByIdAndUpdate(
      req.user!._id,
      {
        $pull: {
          addresses: { _id: addressId },
        },
      },
      { new: true },
    );

    res.status(200).json({
      status: "success",
      message: "Address removed successfully",
      data: user?.addresses,
    });
  });

// @desc      Update address from addresses list
// @route     PUT /api/v1/addresses/:addressId
// @access    Private/User
export const updateAddress: RequestHandler<{ addressId: string }> =
  asyncHandler(async (req, res, _next) => {
    const user = await User.findById(req.user!._id);

    const address = user?.addresses?.id(req.params.addressId);

    if (address) {
      address.apartment = req.body.apartment || address.apartment;
      address.address = req.body.address || address.address;
      address.phone = req.body.phone || address.phone;
      address.city = req.body.city || address.city;
      address.governorate = req.body.governorate || address.governorate;
      address.firstName = req.body.firstName || address.firstName;
      address.lastName = req.body.lastName || address.lastName;

      await user!.save();
    }

    res.status(200).json({
      status: "success",
      message: "Address updated successfully",
      data: address,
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
