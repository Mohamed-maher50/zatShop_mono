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
import { validate } from "../middlewares/requestValidation.js";

const router = express.Router({ mergeParams: true });

router
  .route("/")
  .get(
    validate({ params: reviewProductParentParamsSchema }),
    createFilterObj,
    executeDeletedMiddleware,
    getReviews,
  )
  .post(
    authController.auth,
    authController.allowedTo("user"),
    setProductAndUserIds,
    validate({
      body: createReviewSchema,
      params: reviewProductParentParamsSchema,
    }),
    preventDuplicateReview,
    createReview,
  );

router
  .route("/:id")
  .get(
    validate({ params: reviewParamsSchema }),
    executeDeletedMiddleware,
    getReview,
  )
  .put(
    authController.auth,
    authController.allowedTo("user"),
    validate({
      body: updateReviewSchema,
      params: reviewParamsSchema,
    }),
    ensureReviewOwner,
    updateReview,
  )
  .delete(
    authController.auth,
    authController.allowedTo("user", "manager", "admin"),
    validate({ params: reviewParamsSchema }),
    ensureReviewCanBeDeleted,
    deleteReview,
  );

export default router;
