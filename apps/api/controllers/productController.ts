import type { NextFunction, Request, RequestHandler, Response } from "express";

import asyncHandler from "express-async-handler";
import multer from "multer";
import { v4 as uuidv4 } from "uuid";

import * as factory from "./handlersFactory.js";
import { ProductModel } from "../models/productModel.js";
import { ApiError } from "../utils/apiError.js";

interface ProductUploadFiles {
  imageCover?: Express.Multer.File[];
  images?: Express.Multer.File[];
}

const productFilesFromRequest = (request: Request): ProductUploadFiles => {
  if (!request.files || Array.isArray(request.files)) {
    return {};
  }

  return request.files;
};

const imageExtension = (file: Express.Multer.File): string =>
  file.mimetype.split("/")[1] ?? "jpeg";

// Storage configuration
const multerStorage = multer.memoryStorage();

// Filter to accept only images
const multerFilter = (
  _request: Request,
  file: Express.Multer.File,
  callback: multer.FileFilterCallback,
): void => {
  if (file.mimetype.startsWith("image")) {
    callback(null, true);
    return;
  }

  callback(new ApiError("only images allowed", 400));
};

const upload = multer({ fileFilter: multerFilter, storage: multerStorage });

// @desc    Upload product images (imageCover and images)
export const uploadProductImages: RequestHandler = upload.fields([
  { maxCount: 1, name: "imageCover" },
  { maxCount: 5, name: "images" },
]);

// @desc    Resize and process product images
export const resizeProductImages: RequestHandler = asyncHandler(
  async (
    request: Request,
    _response: Response,
    next: NextFunction,
  ): Promise<void> => {
    const files = productFilesFromRequest(request);

    // Process imageCover
    if (files.imageCover?.[0]) {
      const extension = imageExtension(files.imageCover[0]);
      const imageCoverFilename = `products-${uuidv4()}-${Date.now()}-cover.${extension}`;

      // await sharp(files.imageCover[0].buffer)
      //   .resize(2000, 1333)
      //   .toFormat('jpeg')
      //   .jpeg({ quality: 90 })
      //   .toFile(`uploads/products/${imageCoverFilename}`);

      request.body.imageCover = imageCoverFilename;
    }

    const productImages: string[] = [];
    request.body.images = productImages;

    // Process images array
    if (files.images) {
      await Promise.all(
        files.images.map(async (image, index) => {
          const extension = imageExtension(image);
          const filename = `products-${uuidv4()}-${Date.now()}-${
            index + 1
          }.${extension}`;

          // await sharp(image.buffer)
          //   .resize(800, 800)
          //   .toFormat('jpeg')
          //   .jpeg({ quality: 90 })
          //   .toFile(`uploads/products/${filename}`);

          productImages.push(filename);
        }),
      );
    }

    next();
  },
);

// @desc      Get all products
// @route     GET /api/v1/products
// @access    Public
export const getProducts = factory.getAll(ProductModel, "Products");

// @desc      Get specific product by id
// @route     GET /api/v1/products/:id
// @access    Public
export const getProduct = factory.getOne(ProductModel, "reviews brand");

// @desc      Create product
// @route     POST /api/v1/products
// @access    Private
export const createProduct = factory.createOne(ProductModel);

// @desc      Update product
// @route     PATCH /api/v1/products/:id
// @access    Private
export const updateProduct = factory.updateOne(ProductModel);

// @desc      Delete product
// @route     DELETE /api/v1/products/:id
// @access    Private
export const deleteProduct = factory.softDeleteOne(ProductModel);
