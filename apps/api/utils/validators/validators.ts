import { validationResult, type CustomValidator } from "express-validator";
import SubCategory from "../../models/subCategoryModel.js";

import slugify from "slugify";
import CategoryModel from "../../models/categoryModel.js";
export const setSlug: CustomValidator = (title, { req }) => {
  req.body.slug = slugify(title);
  return true;
};

export const IMAGE_URL_REGEX = /^https?:\/\/.+\.(jpg|jpeg|png|gif|webp)$/i;

export const validateCategory: CustomValidator = async (categoryId) => {
  const category = await CategoryModel.exists({ _id: categoryId });
  if (!category)
    throw new Error(`No category exists for this id: ${categoryId}`);
  return true;
};

export const validateSubcategories: CustomValidator = async (
  subcategoryIds,
  { req },
) => {
  if (!Array.isArray(subcategoryIds) || !validationResult(req).isEmpty()) {
    return true;
  }

  const validSubcategories = await SubCategory.countDocuments({
    _id: { $in: subcategoryIds },
    category: req.body.category,
  });
  if (validSubcategories !== subcategoryIds.length) {
    throw new Error("Subcategory does not belong to the selected category");
  }

  return true;
};
