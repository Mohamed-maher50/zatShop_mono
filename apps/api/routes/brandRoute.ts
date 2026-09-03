import express from "express";
import {
  getBrands,
  createBrand,
  getBrand,
  updateBrand,
  deleteBrand,
  uploadBrandImage,
  resizeImage,
  deleteAll,
  setBrandSlug,
} from "../controllers/brandController.js";

import {
  brandParamsRequestSchema,
  createBrandRequestSchema,
  updateBrandRequestSchema,
} from "@repo/zod";
import * as authController from "../controllers/authController.js";
import { executeDeletedMiddleware } from "../middlewares/softDeleteMiddleware.js";
import { zodValidatorMiddleware } from "../middlewares/zodValidatorMiddleware.js";

const router = express.Router();

router
  .route("/")
  .get(executeDeletedMiddleware, getBrands)
  .post(
    authController.auth,
    authController.allowedTo("admin", "manager"),
    uploadBrandImage,
    zodValidatorMiddleware(createBrandRequestSchema, {
      getAdditionalInput: ({ file }) => (file ? { file } : {}),
    }),
    setBrandSlug,
    resizeImage,
    createBrand,
  )
  .delete(deleteAll);
// router.use(idValidation);
router
  .route("/:id")
  .get(zodValidatorMiddleware(brandParamsRequestSchema), getBrand)
  .put(
    authController.auth,
    authController.allowedTo("admin", "manager"),
    uploadBrandImage,
    zodValidatorMiddleware(updateBrandRequestSchema, {
      getAdditionalInput: ({ file }) => (file ? { file } : {}),
    }),
    setBrandSlug,
    resizeImage,
    updateBrand,
  )
  .delete(
    authController.auth,
    authController.allowedTo("admin"),
    zodValidatorMiddleware(brandParamsRequestSchema),
    deleteBrand,
  );

export default router;
