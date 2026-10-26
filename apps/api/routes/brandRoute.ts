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
import { attachSingleUploadToBody } from "../middlewares/attachUploadToBody.js";
import { validate } from "../middlewares/requestValidation.js";
import { imageFileSchema } from "../schemas/uploads/imageUpload.schema.js";

const router = express.Router();

const createBrandRequestSchema = createBrandSchema
  .partial({ image: true })
  .extend({ uploadedFile: imageFileSchema.optional() })
  .superRefine(({ image, uploadedFile }, context) => {
    if (!image && !uploadedFile) {
      context.addIssue({
        code: "custom",
        message: "صورة العلامة التجارية مطلوبة.",
        path: ["image"],
      });
    }
  })
  .transform(({ uploadedFile: _uploadedFile, ...body }) => body);

const updateBrandRequestSchema = updateBrandSchema
  .extend({ uploadedFile: imageFileSchema.optional() })
  .superRefine((body, context) => {
    if (!body.image && !body.name && !body.uploadedFile) {
      context.addIssue({
        code: "custom",
        message: "أدخل اسم العلامة التجارية أو صورتها لتحديثها.",
        path: ["_form"],
      });
    }
  })
  .transform(({ uploadedFile: _uploadedFile, ...body }) => body);

router
  .route("/")
  .get(executeDeletedMiddleware, getBrands)
  .post(
    authController.auth,
    authController.allowedTo("admin", "manager"),
    uploadBrandImage,
    attachSingleUploadToBody,
    validate({ body: createBrandRequestSchema }),
    setBrandSlug,
    resizeImage,
    createBrand,
  )
  .delete(authController.auth, authController.allowedTo("admin"), deleteAll);
// router.use(idValidation);
router
  .route("/:id")
  .get(validate({ params: brandParamsSchema }), getBrand)
  .put(
    authController.auth,
    authController.allowedTo("admin", "manager"),
    uploadBrandImage,
    attachSingleUploadToBody,
    validate({ body: updateBrandRequestSchema, params: brandParamsSchema }),
    setBrandSlug,
    resizeImage,
    updateBrand,
  )
  .delete(
    authController.auth,
    authController.allowedTo("admin"),
    validate({ params: brandParamsSchema }),
    deleteBrand,
  );

export default router;
