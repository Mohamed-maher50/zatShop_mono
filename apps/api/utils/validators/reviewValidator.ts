import type { RequestHandler } from "express";
import type { CustomValidator, ValidationChain } from "express-validator";
import type { AuthenticatedUser } from "../../types/express.js";

import { check } from "express-validator";

import { validatorMiddleware } from "../../middlewares/validatorMiddleware.js";
import Review from "../../models/reviewModel.js";

type ValidatorChain = Array<RequestHandler | ValidationChain>;

const rejectValidation = (message: string): Promise<never> =>
  Promise.reject(new Error(message));

interface AuthenticatedRequest {
  body?: unknown;
  user?: AuthenticatedUser;
}

const requireUser = (request: AuthenticatedRequest): AuthenticatedUser => {
  if (!request.user) {
    throw new Error("You are not logged in. Please login to get access");
  }

  return request.user;
};

const rejectExistingReview: CustomValidator = async (_value, { req }) => {
  const existingReview = await Review.findOne({
    product: req.body.product,
    user: req.body.user,
  });

  if (existingReview) {
    return rejectValidation("You already added review on this product");
  }

  return true;
};

const rejectUnauthorizedReviewUpdate: CustomValidator = async (
  value,
  { req },
) => {
  const review = await Review.findOne({ _id: value });

  if (!review) {
    return rejectValidation(`There is no review for this id ${value}`);
  }

  const user = requireUser(req);

  if (review.user._id.toString() !== user._id.toString()) {
    return rejectValidation("You are not allowed to perform this action");
  }

  return true;
};

const rejectUnauthorizedReviewDelete: CustomValidator = async (
  value,
  { req },
) => {
  const user = requireUser(req);

  if (user.role !== "user") {
    return true;
  }

  const review = await Review.findOne({ _id: value, user: user._id });

  if (!review) {
    return rejectValidation("You are not allowed to perform this action");
  }

  return true;
};

// Create Review Validator
export const createReviewValidator: ValidatorChain = [
  check("review")
    .notEmpty()
    .withMessage("Review required")
    .custom(rejectExistingReview),
  check("rating")
    .notEmpty()
    .withMessage("Rating required")
    .isFloat({ max: 5, min: 1 })
    .withMessage("Rating min value 1.0 and max 5.0"),
  check("user").isMongoId().withMessage("Invalid User ID format"),
  check("product").isMongoId().withMessage("Invalid Product ID format"),
  validatorMiddleware,
];

// Get Review Validator
export const getReviewValidator: ValidatorChain = [
  check("id").isMongoId().withMessage("Invalid ID format"),
  validatorMiddleware,
];

// Update Review Validator
export const updateReviewValidator: ValidatorChain = [
  check("id")
    .isMongoId()
    .withMessage("Invalid ID format")
    .custom(rejectUnauthorizedReviewUpdate),
  validatorMiddleware,
];

// Delete Review Validator
export const deleteReviewValidator: ValidatorChain = [
  check("id")
    .isMongoId()
    .withMessage("Invalid ID format")
    .custom(rejectUnauthorizedReviewDelete),
  validatorMiddleware,
];
