import type { NextFunction, Request, Response } from "express";

import * as factory from "./handlersFactory.js";
import SubCategory from "../models/subCategoryModel.js";

// Middleware to set categoryId in body before creating subcategory
export const setCategoryIdBody = (
  request: Request,
  _response: Response,
  next: NextFunction,
): void => {
  if (!request.body.category) {
    request.body.category = request.params.categoryId;
  }

  next();
};

// Middleware to create filterObject for get subcategories in category
export const createFilterObject = (
  request: Request,
  _response: Response,
  next: NextFunction,
): void => {
  request.filterObject = request.params.categoryId
    ? { category: request.params.categoryId }
    : {};

  next();
};

export const createFilterObj = createFilterObject;

// @desc      Get all subcategories
// @route     GET /api/v1/categories
// @access    Public
export const getSubCategories = factory.getAll(SubCategory);

// @desc      Get specific subcategory by id
// @route     GET /api/v1/categories/:id
// @access    Public
export const getSubCategory = factory.getOne(SubCategory);

// @desc      Create subcategory
// @route     POST /api/v1/subcategories
// @access    Private
export const createSubCategory = factory.createOne(SubCategory);

// @desc      Update subcategory
// @route     PATCH /api/v1/categories/:id
// @access    Private
export const updateSubCategory = factory.updateOne(SubCategory);

// @desc      Delete subcategory
// @route     DELETE /api/v1/categories/:id
// @access    Private
export const deleteSubCategory = factory.softDeleteOne(SubCategory);
