import type { NextFunction, Request, Response } from "express";

import asyncHandler from "express-async-handler";
import slugify from "slugify";
import { v4 as uuidv4 } from "uuid";

import * as factory from "./handlersFactory.js";
import { uploadSingleImage } from "../middlewares/imageUpload.js";
import Category from "../models/categoryModel.js";

export const uploadCategoryImage = uploadSingleImage("image");

export const setCategorySlug = (
  request: Request,
  _response: Response,
  next: NextFunction,
): void => {
  if (request.body.name) {
    request.body.slug = slugify(request.body.name);
  }

  next();
};

export const resizeImage = asyncHandler(
  async (
    request: Request,
    _response: Response,
    next: NextFunction,
  ): Promise<void> => {
    if (!request.file) {
      next();
      return;
    }

    const extension = request.file.mimetype.split("/")[1];
    request.body.image = `category-${uuidv4()}-${Date.now()}.${extension}`;

    next();
  },
);

export const getCategories = factory.getAll(Category);
export const getCategory = factory.getOne(Category);
export const createCategory = factory.createOne(Category);
export const updateCategory = factory.updateOne(Category);
export const deleteCategory = factory.deleteOne(Category);
export const deleteAll = factory.deleteAll(Category);
