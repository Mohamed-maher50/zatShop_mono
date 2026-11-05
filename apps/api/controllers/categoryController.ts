import type { NextFunction, Request, Response } from "express";

import asyncHandler from "express-async-handler";
import slugify from "slugify";
import { v4 as uuidv4 } from "uuid";

import * as factory from "./handlersFactory.js";
import { uploadSingleImage } from "../middlewares/imageUpload.js";
import Category from "../models/categoryModel.js";
import sharp from "sharp";
import { mkdir } from "node:fs/promises";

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
    if (!request.file) return next();

    const format =
      request.file.mimetype === "image/png"
        ? "png"
        : request.file.mimetype === "image/webp"
          ? "webp"
          : "jpeg";
    const filename = `category-${uuidv4()}-${Date.now()}.${format}`;
    const uploadDir = "uploads/categories";
    await mkdir(uploadDir, { recursive: true });
    await sharp(request.file.buffer)
      .resize(500, 500)
      .toFormat(format, { quality: 90 })
      .toFile(`uploads/categories/${filename}`); // write into a file on the disk

    request.body.image = filename;

    next();
  },
);

export const getCategories = factory.getAll(Category);
export const getCategory = factory.getOne(Category);
export const createCategory = factory.createOne(Category);
export const updateCategory = factory.updateOne(Category);
export const deleteCategory = factory.deleteOne(Category);
export const deleteAll = factory.deleteAll(Category);
