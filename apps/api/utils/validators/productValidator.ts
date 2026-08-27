import type { RequestHandler } from "express";
import type { CustomValidator, ValidationChain } from "express-validator";

import { body, check } from "express-validator";
import { Types } from "mongoose";
import slugify from "slugify";

import { validatorMiddleware } from "../../middlewares/validatorMiddleware.js";
import { CategoryModel } from "../../models/categoryModel.js";
import SubCategory from "../../models/subCategoryModel.js";

type ValidatorChain = Array<RequestHandler | ValidationChain>;

interface ProductOptionInput {
  name: string;
  values: unknown[];
}

interface ProductVariantInput {
  attributes: Record<PropertyKey, unknown>;
}

interface ProductValidatorRequest {
  body?: Record<PropertyKey, unknown>;
}

const IMAGE_URL_REGEX = /^https?:\/\/.+\.(jpg|jpeg|png|gif|webp)$/i;

const rejectValidation = (message: string): Promise<never> =>
  Promise.reject(new Error(message));

const isRecord = (value: unknown): value is Record<PropertyKey, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const requestFromValidator = (request: unknown): ProductValidatorRequest =>
  request as ProductValidatorRequest;

const mutableBody = (
  request: ProductValidatorRequest,
): Record<PropertyKey, unknown> => {
  const { body: requestBody } = request;

  if (!isRecord(requestBody)) {
    throw new Error("Invalid request body");
  }

  return requestBody;
};

const isProductOptionInput = (value: unknown): value is ProductOptionInput => {
  if (!isRecord(value)) {
    return false;
  }

  return typeof value.name === "string" && Array.isArray(value.values);
};

const isProductVariantInput = (
  value: unknown,
): value is ProductVariantInput => {
  if (!isRecord(value)) {
    return false;
  }

  return isRecord(value.attributes);
};

const setSlugFromValue: CustomValidator = (value, { req }) => {
  const requestBody = mutableBody(requestFromValidator(req));
  requestBody.slug = slugify(String(value));

  return true;
};

const validateVariantAttributes: CustomValidator = (value, { req }) => {
  const requestBody = mutableBody(requestFromValidator(req));
  const { options } = requestBody;

  if (!Array.isArray(options) || !Array.isArray(value)) {
    throw new Error("Invalid attributes provided for one or more variants");
  }

  const optionsMap = new Map<string, unknown[]>();

  for (const option of options) {
    if (isProductOptionInput(option)) {
      optionsMap.set(option.name, option.values);
    }
  }

  const allVariantsValid = value.every((variant) => {
    if (!isProductVariantInput(variant)) {
      return false;
    }

    return Object.entries(variant.attributes).every(([key, attributeValue]) => {
      const allowedValues = optionsMap.get(key);

      return allowedValues?.includes(attributeValue) ?? false;
    });
  });

  if (!allVariantsValid) {
    throw new Error("Invalid attributes provided for one or more variants");
  }

  return true;
};

const validateAttributesNotEmpty: CustomValidator = (value) => {
  if (!isRecord(value) || Object.keys(value).length === 0) {
    throw new Error("Attributes required");
  }

  return true;
};

const rejectMissingCategory: CustomValidator = async (categoryId) => {
  const category = await CategoryModel.findById(categoryId);

  if (!category) {
    return rejectValidation(`No category exists for this id: ${categoryId}`);
  }

  return true;
};

const subcategoryIdsFromValue = (value: unknown): unknown[] =>
  Array.isArray(value) ? value : [value];

const rejectInvalidSubcategories: CustomValidator = async (value) => {
  const subcategoryIds = subcategoryIdsFromValue(value);
  const results = await SubCategory.find({
    _id: { $exists: true, $in: subcategoryIds },
  });

  if (results.length < 1 || subcategoryIds.length !== results.length) {
    return rejectValidation("Invalid subcategory IDs");
  }

  return true;
};

const rejectSubcategoriesOutsideCategory: CustomValidator = async (
  value,
  { req },
) => {
  const requestBody = mutableBody(requestFromValidator(req));
  const subcategoryIds = subcategoryIdsFromValue(value).map(String);
  const categoryId = requestBody.category;

  if (typeof categoryId !== "string" || !Types.ObjectId.isValid(categoryId)) {
    return true;
  }

  const subcategories = await SubCategory.find({
    category: new Types.ObjectId(categoryId),
  });
  const subIdsInDB = subcategories.map((subcategory) =>
    String(subcategory._id),
  );
  const allSubcategoriesBelongToCategory = subcategoryIds.every((id) =>
    subIdsInDB.includes(id),
  );

  if (!allSubcategoriesBelongToCategory) {
    return rejectValidation(
      "Subcategory does not belong to the selected category",
    );
  }

  return true;
};

// Create Product Validator
export const createProductValidator: ValidatorChain = [
  body("images")
    .isArray({ min: 1 })
    .withMessage("At least one image is required"),
  body("images.*.url")
    .notEmpty()
    .withMessage("Image URL is required")
    .matches(IMAGE_URL_REGEX)
    .withMessage("Invalid image URL"),
  body("images.*.alt").optional().isString().trim(),
  body("images.*.id").optional().isString(),

  check("options")
    .isArray({ min: 1 })
    .withMessage("options must have at least one item"),
  body("options.*.name")
    .notEmpty()
    .withMessage("Option name is required")
    .isString()
    .withMessage("Option name must be a string"),
  body("options.*.values")
    .isArray({ min: 1 })
    .withMessage("Option values must be a non-empty array"),

  check("variants")
    .isArray({ min: 1 })
    .withMessage("At least one variant is required")
    .custom(validateVariantAttributes),

  body("variants.*.price")
    .isFloat({ min: 0 })
    .withMessage("Price must be >= 0"),
  body("variants.*.images")
    .isArray({ min: 1 })
    .withMessage("At least one image is required for each variant"),
  body("variants.*.images.*.url")
    .notEmpty()
    .withMessage("Image URL is required")
    .isString()
    .withMessage("Image URL must be a string"),
  body("variants.*.images.*.id").optional().isString(),
  body("variants.*.stock").isInt({ min: 0 }).withMessage("Stock must be >= 0"),
  body("variants.*.attributes").custom(validateAttributesNotEmpty),

  check("title")
    .isLength({ min: 3 })
    .withMessage("must be at least 3 chars")
    .notEmpty()
    .withMessage("Product title is required")
    .custom(setSlugFromValue),

  check("description")
    .notEmpty()
    .withMessage("Product description is required")
    .isLength({ max: 2000 })
    .withMessage("Too long description"),

  body("imageCover")
    .notEmpty()
    .withMessage("Product imageCover is required")
    .isObject()
    .withMessage("imageCover must be an object"),
  body("imageCover.url")
    .notEmpty()
    .withMessage("imageCover url is required")
    .isString()
    .withMessage("imageCover url must be a string")
    .isURL()
    .withMessage("imageCover url must be a valid URL"),
  body("imageCover.id").optional().isString(),

  check("category")
    .notEmpty()
    .withMessage("Product must belong to a category")
    .isMongoId()
    .withMessage("Invalid ID format")
    .custom(rejectMissingCategory),

  check("subcategory")
    .optional()
    .toArray()
    .custom(rejectInvalidSubcategories)
    .custom(rejectSubcategoriesOutsideCategory),

  check("brand").optional().isMongoId().withMessage("Invalid ID format"),

  check("ratingsAverage")
    .optional()
    .isNumeric()
    .withMessage("ratingsAverage must be a number")
    .isLength({ min: 1 })
    .withMessage("Rating must be above or equal 1.0")
    .isLength({ max: 5 })
    .withMessage("Rating must be below or equal 5.0"),

  check("ratingsQuantity")
    .optional()
    .isNumeric()
    .withMessage("ratingsQuantity must be a number"),

  validatorMiddleware,
];

// Get Product Validator
export const getProductValidator: ValidatorChain = [
  check("id").isMongoId().withMessage("Invalid ID format"),
  validatorMiddleware,
];

// Update Product Validator
export const updateProductValidator: ValidatorChain = [
  check("id").isMongoId().withMessage("Invalid ID format"),
  body("title").optional().custom(setSlugFromValue),
  validatorMiddleware,
];

// Delete Product Validator
export const deleteProductValidator: ValidatorChain = [
  check("id").isMongoId().withMessage("Invalid ID format"),
  validatorMiddleware,
];
