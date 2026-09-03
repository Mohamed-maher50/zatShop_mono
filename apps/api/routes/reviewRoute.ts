import express from "express";
import {
  createReviewRequestSchema,
  reviewParamsRequestSchema,
  reviewProductParentParamsRequestSchema,
  updateReviewRequestSchema,
} from "@repo/zod";

import * as authController from "../controllers/authController.js";
import {
  createFilterObj,
  createReview,
  ensureReviewCanBeDeleted,
  ensureReviewOwner,
  deleteReview,
  getReview,
  getReviews,
  preventDuplicateReview,
  setProductAndUserIds,
  updateReview,
} from "../controllers/reviewController.js";
import { executeDeletedMiddleware } from "../middlewares/softDeleteMiddleware.js";
import { zodValidatorMiddleware } from "../middlewares/zodValidatorMiddleware.js";

const router = express.Router({ mergeParams: true });

router
  .route("/")
  .get(
    zodValidatorMiddleware(reviewProductParentParamsRequestSchema),
    createFilterObj,
    executeDeletedMiddleware,
    getReviews,
  )
  .post(
    authController.auth,
    authController.allowedTo("user"),
    setProductAndUserIds,
    zodValidatorMiddleware(createReviewRequestSchema),
    preventDuplicateReview,
    createReview,
  );

router
  .route("/:id")
  .get(
    zodValidatorMiddleware(reviewParamsRequestSchema),
    executeDeletedMiddleware,
    getReview,
  )
  .put(
    authController.auth,
    authController.allowedTo("user"),
    zodValidatorMiddleware(updateReviewRequestSchema),
    ensureReviewOwner,
    updateReview,
  )
  .delete(
    authController.auth,
    authController.allowedTo("user", "manager", "admin"),
    zodValidatorMiddleware(reviewParamsRequestSchema),
    ensureReviewCanBeDeleted,
    deleteReview,
  );

export default router;
