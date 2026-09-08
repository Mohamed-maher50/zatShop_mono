// brandController.js
import type { RequestHandler } from "express";
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { v4 as uuidv4 } from "uuid";
import asyncHandler from "express-async-handler";
import slugify from "slugify";

import * as factory from "./handlersFactory.js";
import { uploadSingleImage } from "../middlewares/imageUpload.js";
import Brand from "../models/brandModel.js";
import sharp from "sharp";

const uploadsDirectory = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  "uploads",
  "brands",
);

export const uploadBrandImage = uploadSingleImage("image");

export const setBrandSlug: RequestHandler = (req, _res, next) => {
  if (req.body.name) {
    req.body.slug = slugify(req.body.name);
  }

  next();
};

// Resize image
export const resizeImage = asyncHandler(async (req, res, next) => {
  if (!req.file) return next();

  // req.file.filename = `category-${uuidv4()}-${Date.now()}.jpeg`;
  const ext = req.file.mimetype.split("/")[1];
  const filename = `brand-${uuidv4()}-${Date.now()}.${ext}`;

  await mkdir(uploadsDirectory, { recursive: true });
  await sharp(req.file.buffer)
    .resize(500, 500)
    .toFormat("jpeg")
    .jpeg({ quality: 90 })
    .toFile(path.join(uploadsDirectory, filename));

  req.body.image = filename;
  next();
});

// @desc      Get all brands
// @route     GET /api/v1/brands
// @access    Public
export const getBrands = factory.getAll(Brand);

// @desc      Get specific brand by id
// @route     GET /api/v1/brands/:id
// @access    Public
export const getBrand = factory.getOne(Brand);

// @desc      Create brand
// @route     POST /api/v1/brands
// @access    Private
export const createBrand = factory.createOne(Brand);

// @desc      Update brand
// @route     PATCH /api/v1/brands/:id
// @access    Private
export const updateBrand = factory.updateOne(Brand);

// @desc     Delete brand
// @route    DELETE /api/v1/brands/:id
// @access   Private
export const deleteBrand = factory.softDeleteOne(Brand);

export const deleteAll = factory.deleteAll(Brand);
