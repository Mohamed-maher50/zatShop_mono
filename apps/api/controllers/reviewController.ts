import type { RequestHandler } from "express";

import * as factory from "./handlersFactory.js";
import Review from "../models/reviewModel.js";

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

  if (!request.body.user) {
    request.body.user = request.user?._id;
  }

  next();
};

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
