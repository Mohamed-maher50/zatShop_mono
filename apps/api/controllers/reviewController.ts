import type { RequestHandler } from "express";

import asyncHandler from "express-async-handler";

import * as factory from "./handlersFactory.js";
import Review from "../models/reviewModel.js";
import { ApiError } from "../utils/apiError.js";

// Middleware to create filterObject for get reviews in product
export const createFilterObj: RequestHandler = (request, _response, next) => {
  request.filterObject = request.params.productId
    ? { product: request.params.productId }
    : {};

  next();
};

// @desc      Get all reviews
// @route     GET /api/v1/reviews
// @access    Public
export const getReviews = factory.getAll(Review);

// @desc      Get specific review by id
// @route     GET /api/v1/reviews/:id
// @access    Public
export const getReview = factory.getOne(Review);

// Allow nested routes
export const setProductAndUserIds: RequestHandler = (
  request,
  _response,
  next,
) => {
  if (!request.body.product) {
    request.body.product = request.params.productId;
  }

  if (request.user?._id) {
    request.body.user = request.user._id.toString();
  }

  console.log(request.user?._id);
  next();
};

export const preventDuplicateReview: RequestHandler = asyncHandler(
  async (request, _response, next) => {
    const existingReview = await Review.findOne({
      product: request.body.product,
      user: request.body.user,
    });

    if (existingReview) {
      next(new ApiError("You already added review on this product", 400));
      return;
    }

    next();
  },
);

export const ensureReviewOwner: RequestHandler = asyncHandler(
  async (request, _response, next) => {
    const review = await Review.findById(request.params.id);

    if (!review) {
      next(
        new ApiError(
          `There is no review for this id ${request.params.id}`,
          404,
        ),
      );
      return;
    }

    if (!request.user) {
      next(
        new ApiError("You are not logged in. Please login to get access", 401),
      );
      return;
    }

    if (review.user._id.toString() !== request.user._id.toString()) {
      next(new ApiError("You are not allowed to perform this action", 403));
      return;
    }

    next();
  },
);

export const ensureReviewCanBeDeleted: RequestHandler = asyncHandler(
  async (request, _response, next) => {
    if (!request.user) {
      next(
        new ApiError("You are not logged in. Please login to get access", 401),
      );
      return;
    }

    if (request.user.role !== "user") {
      next();
      return;
    }

    const review = await Review.findOne({
      _id: request.params.id,
      user: request.user._id,
    });

    if (!review) {
      next(new ApiError("You are not allowed to perform this action", 403));
      return;
    }

    next();
  },
);
// @desc      Create review
// @route     POST /api/v1/reviews
// @access    Private/Protect
export const createReview = factory.createOne(Review);

// @desc      Update review
// @route     PATCH /api/v1/reviews/:id
// @access    Private/Protect
export const updateReview = factory.updateOne(Review);

// @desc      Delete review
// @route     DELETE /api/v1/reviews/:id
// @access    Private/Protect
export const deleteReview = factory.deleteOne(Review);
