import type { RequestHandler } from "express";
import type { CustomValidator, ValidationChain } from "express-validator";

import { body, param, validationResult } from "express-validator";

import { validatorMiddleware } from "../../middlewares/validatorMiddleware.js";
import { getVariantConfigurationError } from "../variantConfiguration.js";
import {
  IMAGE_URL_REGEX,
  setSlug,
  validateCategory,
  validateSubcategories,
} from "./validators.js";

type ValidatorChain = Array<RequestHandler | ValidationChain>;

const validateVariantConfiguration: CustomValidator = (variants, { req }) => {
  if (!Array.isArray(variants) || !validationResult(req).isEmpty()) return true;

  const error = getVariantConfigurationError(
    req.body.options,
    variants.map((variant) => variant.attributes),
  );
  if (error) throw new Error(error);
  return true;
};

const optionalFreeShipping = body("isFreeShipping")
  .optional()
  .customSanitizer((value) => (value === "" ? false : value))
  .isBoolean()
  .withMessage("isFreeShipping must be a boolean")
  .toBoolean();

export const createProductValidator: ValidatorChain = [
  body("title")
    .isString()
    .trim()
    .isLength({ min: 3, max: 100 })
    .withMessage("Product title must be between 3 and 100 characters")
    .bail()
    .custom(setSlug),
  body("description")
    .isString()
    .trim()
    .isLength({ min: 1, max: 2000 })
    .withMessage("Product description must be between 1 and 2000 characters"),
  body("imageCover").isObject().withMessage("Product imageCover is required"),
  body("imageCover.url")
    .isURL()
    .withMessage("imageCover url must be a valid URL"),
  body("imageCover.id").optional().isString(),
  body("images")
    .isArray({ min: 1 })
    .withMessage("At least one image is required"),
  body("images.*.url")
    .isURL()
    .matches(IMAGE_URL_REGEX)
    .withMessage("Invalid image URL"),
  body("images.*.alt").optional().isString().trim(),
  body("images.*.id").optional().isString(),
  body("category")
    .isMongoId()
    .withMessage("Invalid category ID")
    .bail()
    .custom(validateCategory),
  body("subcategory").optional().toArray().isArray({ min: 1 }).bail(),
  body("subcategory.*")
    .optional()
    .isMongoId()
    .withMessage("Invalid subcategory ID"),
  body("subcategory").optional().custom(validateSubcategories),
  body("brand").optional().isMongoId().withMessage("Invalid brand ID"),
  body("options")
    .isArray({ min: 1 })
    .withMessage("At least one option is required"),
  body("options.*.name").isString().trim().notEmpty(),
  body("options.*.values")
    .isArray({ min: 1 })
    .withMessage("Option values must be a non-empty array"),
  body("options.*.values.*").isString().trim().notEmpty(),
  body("variants")
    .isArray({ min: 1 })
    .withMessage("At least one variant is required"),
  body("variants.*.attributes")
    .isObject()
    .withMessage("Variant attributes must be an object")
    .notEmpty()
    .withMessage("Variant attributes are required"),
  body("variants.*.attributes.*").isString().trim().notEmpty(),
  body("variants.*.price")
    .isFloat({ min: 0 })
    .withMessage("Price must be >= 0"),
  body("variants.*.stock").isInt({ min: 0 }).withMessage("Stock must be >= 0"),
  body("variants.*.images")
    .isArray({ min: 1 })
    .withMessage("At least one image is required for each variant"),
  body("variants.*.images.*.url")
    .isURL()
    .withMessage("Variant image URL must be valid"),
  body("variants.*.images.*.alt").optional().isString().trim(),
  body("variants.*.images.*.id").optional().isString(),
  body("variants").custom(validateVariantConfiguration),
  body("ratingsAverage")
    .optional()
    .isFloat({ min: 1, max: 5 })
    .withMessage("ratingsAverage must be between 1 and 5"),
  body("ratingsQuantity")
    .optional()
    .isInt({ min: 0 })
    .withMessage("ratingsQuantity must be a non-negative integer"),
  optionalFreeShipping,
  validatorMiddleware,
];

const idValidator: ValidatorChain = [
  param("id").isMongoId().withMessage("Invalid ID format"),
  validatorMiddleware,
];

export const getProductValidator = idValidator;
export const deleteProductValidator = idValidator;

export const updateProductValidator: ValidatorChain = [
  param("id").isMongoId().withMessage("Invalid ID format"),
  body("title")
    .optional()
    .isString()
    .trim()
    .isLength({ min: 3, max: 100 })
    .withMessage("Product title must be between 3 and 100 characters")
    .bail()
    .custom(setSlug),
  optionalFreeShipping,
  validatorMiddleware,
];
