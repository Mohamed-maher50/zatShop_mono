import express from "express";

import * as authController from "../controllers/authController.js";
import {
  createFilterObj,
  createReview,
  deleteReview,
  getReview,
  getReviews,
  setProductAndUserIds,
  updateReview,
} from "../controllers/reviewController.js";
import { executeDeletedMiddleware } from "../middlewares/softDeleteMiddleware.js";
import {
  createReviewValidator,
  deleteReviewValidator,
  getReviewValidator,
  updateReviewValidator,
} from "../utils/validators/reviewValidator.js";

const router = express.Router({ mergeParams: true });

router
  .route("/")
  .get(createFilterObj, executeDeletedMiddleware, getReviews)
  .post(
    authController.auth,
    authController.allowedTo("user"),
    setProductAndUserIds,
    createReviewValidator,
    createReview,
  );

router
  .route("/:id")
  .get(getReviewValidator, executeDeletedMiddleware, getReview)
  .put(
    authController.auth,
    authController.allowedTo("user"),
    updateReviewValidator,
    updateReview,
  )
  .delete(
    authController.auth,
    authController.allowedTo("user", "manager", "admin"),
    deleteReviewValidator,
    deleteReview,
  );

export default router;
