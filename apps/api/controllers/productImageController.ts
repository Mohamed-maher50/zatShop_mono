import type { ErrorRequestHandler, NextFunction, Response } from "express";
import type { ValidatedRequest } from "express-zod-safe";

import asyncHandler from "express-async-handler";

import type { updateProductRequestSchema } from "../schemas/productRequest.schema.js";

import {
  removeProductImages,
  saveProductImages,
} from "../services/productImageService.js";

type ProductImageRequest = ValidatedRequest<{
  body: typeof updateProductRequestSchema;
}>;

interface ProductImageLocals extends Record<string, unknown> {
  uploadedProductImageIds?: string[];
}

export const saveUploadedProductImages = asyncHandler(
  async (
    request: ProductImageRequest,
    response: Response<unknown, ProductImageLocals>,
    next: NextFunction,
  ) => {
    const { imageCover, images } = request.body;
    const coverFile =
      imageCover && "file" in imageCover ? imageCover.file : undefined;
    const galleryFiles =
      images && !Array.isArray(images) ? images.files : undefined;

    if (!coverFile && !galleryFiles) {
      next();
      return;
    }

    const savedImages = await saveProductImages({
      imageCover: coverFile ? [coverFile] : undefined,
      images: galleryFiles,
    });
    response.locals.uploadedProductImageIds = [
      ...(savedImages.imageCover ? [savedImages.imageCover] : []),
      ...(savedImages.images ?? []),
    ];
    const baseUrl = `${request.protocol}://${request.get("host")}/products`;
    const toImage = (filename: string) => ({
      id: filename,
      url: `${baseUrl}/${filename}`,
    });

    if (savedImages.imageCover) {
      request.body.imageCover = toImage(savedImages.imageCover);
    }
    if (savedImages.images) {
      request.body.images = savedImages.images.map(toImage);
    }

    next();
  },
);

export const cleanupProductImageUploads: ErrorRequestHandler<
  unknown,
  unknown,
  unknown,
  unknown,
  ProductImageLocals
> = async (error: unknown, _request, response, next) => {
  const filenames = response.locals.uploadedProductImageIds;

  if (filenames) {
    try {
      await removeProductImages(filenames);
    } catch (cleanupError) {
      console.error("Failed to clean up product image uploads:", cleanupError);
    }
  }

  next(error);
};
