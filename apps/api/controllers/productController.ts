import type { Request, RequestHandler, Response } from "express";

import asyncHandler from "express-async-handler";
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import slugify from "slugify";
import multer from "multer";
import sharp from "sharp";
import { v4 as uuidv4 } from "uuid";

import * as factory from "./handlersFactory.js";
import { ProductModel } from "../models/productModel.js";
import { CategoryModel } from "../models/categoryModel.js";
import SubCategory from "../models/subCategoryModel.js";
import { imageOnlyFilter } from "../lib/multer/checkUploadedImageType.js";
import { MAX_IMAGE_UPLOAD_BYTES } from "../schemas/uploads/imageUpload.schema.js";
import { ApiError, ApiValidationError } from "../utils/apiError.js";

interface ProductUploadFiles {
  imageCover?: Express.Multer.File[];
  images?: Express.Multer.File[];
}

interface UploadedProductImage {
  id: string;
  url: string;
}

const productsUploadDirectory = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  "uploads",
  "products",
);

const productFilesFromRequest = (request: Request): ProductUploadFiles => {
  if (!request.files || Array.isArray(request.files)) {
    return {};
  }

  return request.files;
};

const upload = multer({
  fileFilter: imageOnlyFilter,
  limits: { fileSize: MAX_IMAGE_UPLOAD_BYTES },
  storage: multer.memoryStorage(),
});

// @desc    Upload product images (imageCover and images)
export const uploadProductImages: RequestHandler = upload.fields([
  { maxCount: 1, name: "imageCover" },
  { maxCount: 5, name: "images" },
]);

const toUploadedImage = (
  request: Request,
  filename: string,
): UploadedProductImage => ({
  id: filename,
  url: `${request.protocol}://${request.get("host")}/products/${filename}`,
});

const saveProductImage = async (
  file: Express.Multer.File,
  filename: string,
  width: number,
  height: number,
): Promise<void> => {
  await sharp(file.buffer)
    .resize(width, height, { fit: "cover", withoutEnlargement: true })
    .jpeg({ quality: 90 })
    .toFile(path.join(productsUploadDirectory, filename));
};

// @desc    Upload and optimize product images
// @route   POST /api/v1/products/images
// @access  Private/Admin-Manager
export const saveUploadedProductImages: RequestHandler = asyncHandler(
  async (request: Request, response: Response): Promise<void> => {
    const files = productFilesFromRequest(request);
    const coverFile = files.imageCover?.[0];
    const productImageFiles = files.images ?? [];

    if (!coverFile && productImageFiles.length === 0) {
      throw new ApiValidationError(request.t("errors.validation"), {
        imageCover: ["أرسل صورة غلاف واحدة أو صورة منتج واحدة على الأقل."],
      });
    }

    await mkdir(productsUploadDirectory, { recursive: true });

    const timestamp = Date.now();
    const coverFilename = coverFile
      ? `product-${uuidv4()}-${timestamp}-cover.jpeg`
      : undefined;
    const imageFilenames = productImageFiles.map(
      (_file, index) => `product-${uuidv4()}-${timestamp}-${index + 1}.jpeg`,
    );

    await Promise.all([
      ...(coverFile && coverFilename
        ? [saveProductImage(coverFile, coverFilename, 2000, 1333)]
        : []),
      ...productImageFiles.map((file, index) =>
        saveProductImage(file, imageFilenames[index], 800, 800),
      ),
    ]);

    response.status(201).json({
      data: {
        ...(coverFilename
          ? { imageCover: toUploadedImage(request, coverFilename) }
          : {}),
        images: imageFilenames.map((filename) =>
          toUploadedImage(request, filename),
        ),
      },
    });
  },
);

export const resolveProductCategorySlug: RequestHandler = asyncHandler(
  async (request, _response, next) => {
    const categorySlug = request.query.categorySlug;
    if (categorySlug === undefined) {
      next();
      return;
    }

    if (typeof categorySlug !== "string" || request.query.category) {
      throw new ApiError("Invalid categorySlug filter", 400);
    }

    const slugs = [
      ...new Set(
        categorySlug.split(",").map((slug) => slug.trim().toLowerCase()),
      ),
    ].filter(Boolean);

    if (slugs.length === 0) {
      throw new ApiError("Invalid categorySlug filter", 400);
    }

    const categories = await CategoryModel.find({ slug: { $in: slugs } })
      .select("_id")
      .lean();

    request.filterObject ??= {};
    request.filterObject.category = {
      $in: categories.map((category) => category._id),
    };
    next();
  },
);

export const resolveProductSearchFilters: RequestHandler = asyncHandler(
  async (request, _response, next) => {
    const subcategorySlug = request.query.subcategorySlug;
    if (subcategorySlug !== undefined) {
      if (typeof subcategorySlug !== "string" || !subcategorySlug.trim()) {
        throw new ApiError("Invalid subcategorySlug filter", 400);
      }
      const subcategories = await SubCategory.find({
        slug: subcategorySlug.trim().toLowerCase(),
        isDeleted: { $ne: true },
      })
        .select("_id")
        .lean();
      request.filterObject ??= {};
      request.filterObject.subcategory = {
        $in: subcategories.map((subcategory) => subcategory._id),
      };
    }

    const priceFilter: { $gte?: number; $lte?: number } = {};
    for (const [key, operator] of [
      ["price[gte]", "$gte"],
      ["price[lte]", "$lte"],
    ] as const) {
      const value = request.query[key];
      if (value === undefined) continue;
      const parsed = Number(value);
      if (
        typeof value !== "string" ||
        !value.trim() ||
        !Number.isFinite(parsed) ||
        parsed < 0
      ) {
        throw new ApiError(`Invalid ${key} filter`, 400);
      }
      priceFilter[operator] = parsed;
    }
    if (priceFilter.$gte !== undefined || priceFilter.$lte !== undefined) {
      request.filterObject ??= {};
      request.filterObject.price = priceFilter;
    }
    next();
  },
);

// @desc      Get all products
// @route     GET /api/v1/products
// @access    Public
export const getProducts = factory.getAll(ProductModel, "Products", [
  "categorySlug",
  "subcategorySlug",
  "price[gte]",
  "price[lte]",
]);

// @desc      Get specific product by id
// @route     GET /api/v1/products/:id
// @access    Public
export const getProduct = factory.getOne(ProductModel, "reviews brand");

export const setProductSlug: RequestHandler = (request, _response, next) => {
  if (request.body.title) {
    request.body.slug = slugify(request.body.title);
  }

  next();
};

export const validateProductRelations: RequestHandler = asyncHandler(
  async (request, _response, next) => {
    const category = await CategoryModel.exists({ _id: request.body.category });
    if (!category) {
      next(
        new ApiError(
          `No category exists for this id: ${request.body.category}`,
          404,
        ),
      );
      return;
    }

    const subcategories = request.body.subcategory;
    if (!Array.isArray(subcategories)) {
      next();
      return;
    }

    const validSubcategoryCount = await SubCategory.countDocuments({
      _id: { $in: subcategories },
      category: request.body.category,
    });
    if (validSubcategoryCount !== subcategories.length) {
      next(
        new ApiError(
          "Subcategory does not belong to the selected category",
          400,
        ),
      );
      return;
    }

    next();
  },
);
// @desc      Create product
// @route     POST /api/v1/products
// @access    Private
export const createProduct = factory.createOne(ProductModel, "category");

// @desc      Update product
// @route     PATCH /api/v1/products/:id
// @access    Private
export const updateProduct = factory.updateOne(ProductModel, "category");

// @desc      Delete product
// @route     DELETE /api/v1/products/:id
// @access    Private
export const deleteProduct = factory.softDeleteOne(ProductModel);
