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
  brandParamsSchema,
  createBrandSchema,
  updateBrandSchema,
} from "@repo/zod";
import * as authController from "../controllers/authController.js";
import { executeDeletedMiddleware } from "../middlewares/softDeleteMiddleware.js";
import {
  hasObjectFields,
  zodValidatorMiddleware,
} from "../middlewares/zodValidatorMiddleware.js";
import { imageFileSchema } from "../schemas/uploads/imageUpload.schema.js";

const router = express.Router();

const hasImage = (body: unknown, file: unknown): boolean =>
  (hasObjectFields(body) && Boolean(body.image)) || Boolean(file);

router
  .route("/")
  .get(executeDeletedMiddleware, getBrands)
  .post(
    authController.auth,
    authController.allowedTo("admin", "manager"),
    uploadBrandImage,
    zodValidatorMiddleware(
      {
        body: createBrandSchema.partial({ image: true }),
        file: imageFileSchema.optional(),
      },
      {
        validate: ({ body, file }) =>
          hasImage(body, file)
            ? undefined
            : { field: "image", message: "Brand image is required" },
      },
    ),
    setBrandSlug,
    resizeImage,
    createBrand,
  )
  .delete(deleteAll);
// router.use(idValidation);
router
  .route("/:id")
  .get(zodValidatorMiddleware({ params: brandParamsSchema }), getBrand)
  .put(
    authController.auth,
    authController.allowedTo("admin", "manager"),
    uploadBrandImage,
    zodValidatorMiddleware(
      {
        body: updateBrandSchema,
        file: imageFileSchema.optional(),
        params: brandParamsSchema,
      },
      {
        validate: ({ body, file }) =>
          hasObjectFields(body) || file
            ? undefined
            : {
                field: "_form",
                message: "Provide a brand name or image to update",
              },
      },
    ),
    setBrandSlug,
    resizeImage,
    updateBrand,
  )
  .delete(
    authController.auth,
    authController.allowedTo("admin"),
    zodValidatorMiddleware({ params: brandParamsSchema }),
    deleteBrand,
  );

export default router;
