import express from "express";
import {
  createReviewSchema,
  reviewParamsSchema,
  reviewProductParentParamsSchema,
  updateReviewSchema,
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
    zodValidatorMiddleware({ params: reviewProductParentParamsSchema }),
    createFilterObj,
    executeDeletedMiddleware,
    getReviews,
  )
  .post(
    authController.auth,
    authController.allowedTo("user"),
    setProductAndUserIds,
    zodValidatorMiddleware({
      body: createReviewSchema,
      params: reviewProductParentParamsSchema,
    }),
    preventDuplicateReview,
    createReview,
  );

router
  .route("/:id")
  .get(
    zodValidatorMiddleware({ params: reviewParamsSchema }),
    executeDeletedMiddleware,
    getReview,
  )
  .put(
    authController.auth,
    authController.allowedTo("user"),
    zodValidatorMiddleware({
      body: updateReviewSchema,
      params: reviewParamsSchema,
    }),
    ensureReviewOwner,
    updateReview,
  )
  .delete(
    authController.auth,
    authController.allowedTo("user", "manager", "admin"),
    zodValidatorMiddleware({ params: reviewParamsSchema }),
    ensureReviewCanBeDeleted,
    deleteReview,
  );

export default router;
