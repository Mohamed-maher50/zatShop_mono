import type { RequestHandler } from "express";
import type { ValidationChain } from "express-validator";

import { body, param } from "express-validator";

import { validatorMiddleware } from "../../middlewares/validatorMiddleware.js";

type ValidatorChain = Array<RequestHandler | ValidationChain>;

const SKU_REGEX = /^PROD-[A-Z0-9]{10}$/;
const SKU_FORMAT_MESSAGE =
  "Invalid SKU format. Expected format: PROD-XXXXXXXXXX (uppercase letters and numbers)";

const quantityValidator = body("quantity")
  .isInt({ min: 1 })
  .withMessage("Quantity must be a positive integer");

const skuParamValidator = param("sku")
  .trim()
  .matches(SKU_REGEX)
  .withMessage(SKU_FORMAT_MESSAGE)
  .notEmpty()
  .withMessage("SKU is required");

export const createItemValidator: ValidatorChain = [
  body("productId").isMongoId().withMessage("Invalid productId"),
  body("variantSku")
    .trim()
    .notEmpty()
    .matches(SKU_REGEX)
    .withMessage(SKU_FORMAT_MESSAGE),
  quantityValidator,
  validatorMiddleware,
];

export const updateItemValidator: ValidatorChain = [
  skuParamValidator,
  body("quantity")
    .isInt({ min: 1 })
    .withMessage("Quantity must be a positive integer"),
  validatorMiddleware,
];

export const removeItemValidator: ValidatorChain = [
  skuParamValidator,
  validatorMiddleware,
];
