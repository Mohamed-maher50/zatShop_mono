import { body, check } from "express-validator";
import slugify from "slugify";

import { validatorMiddleware } from "../../middlewares/validatorMiddleware.js";

export const createCategoryValidator = [
  check("name")
    .isLength({ min: 3 })
    .withMessage("must be at least 3 chars")
    .notEmpty()
    .withMessage("Category required")
    .custom((value: string, { req }) => {
      req.body.slug = slugify(value);
      return true;
    }),
  check("image")
    .notEmpty()
    .withMessage("Image URL is required")
    .matches(/^https?:\/\/.+\.(jpg|jpeg|png|gif|webp)$/i)
    .withMessage("Invalid image URL"),
  validatorMiddleware,
];

export const getCategoryValidator = [
  check("id").isMongoId().withMessage("Invalid ID format"),
  validatorMiddleware,
];

export const updateCategoryValidator = [
  check("id").isMongoId().withMessage("Invalid ID format"),
  body("name")
    .optional()
    .custom((value: string, { req }) => {
      req.body.slug = slugify(value);
      return true;
    }),
  validatorMiddleware,
];

export const deleteCategoryValidator = [
  check("id").isMongoId().withMessage("Invalid ID format"),
  validatorMiddleware,
];
