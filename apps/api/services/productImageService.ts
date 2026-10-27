import { mkdir, rm } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

import type { ProductImageUpload } from "../schemas/uploads/imageUpload.schema.js";

import { createImageFilename } from "../utils/images.js";

const PRODUCT_IMAGE_QUALITY = 90;
const PRODUCT_COVER_SIZE = 1000;
const PRODUCT_GALLERY_SIZE = 500;
const productsUploadDirectory = fileURLToPath(
  new URL("../uploads/products/", import.meta.url),
);

interface ProductImageTask {
  buffer: Buffer;
  filename: string;
  size: number;
}

const saveProductImage = async ({
  buffer,
  filename,
  size,
}: ProductImageTask): Promise<void> => {
  await sharp(buffer)
    .resize(size, size, { fit: "cover", withoutEnlargement: true })
    .jpeg({ quality: PRODUCT_IMAGE_QUALITY })
    .toFile(path.join(productsUploadDirectory, filename));
};

export const removeProductImages = async (
  filenames: readonly string[],
): Promise<void> => {
  await Promise.all(
    filenames.map((filename) =>
      rm(path.join(productsUploadDirectory, filename), { force: true }),
    ),
  );
};

export const saveProductImages = async (files: Partial<ProductImageUpload>) => {
  const timestamp = Date.now();
  const coverTask = files.imageCover
    ? {
        buffer: files.imageCover[0].buffer,
        filename: createImageFilename({
          name: "product",
          suffix: "cover",
          timestamp,
        }),
        size: PRODUCT_COVER_SIZE,
      }
    : undefined;
  const galleryTasks = files.images?.map(({ buffer }, index) => ({
    buffer,
    filename: createImageFilename({
      name: "product",
      suffix: index + 1,
      timestamp,
    }),
    size: PRODUCT_GALLERY_SIZE,
  }));
  const tasks = [...(coverTask ? [coverTask] : []), ...(galleryTasks ?? [])];

  await mkdir(productsUploadDirectory, { recursive: true });
  const results = await Promise.allSettled(tasks.map(saveProductImage));
  const failure = results.find((result) => result.status === "rejected");

  if (failure) {
    await removeProductImages(tasks.map(({ filename }) => filename));
    throw failure.reason;
  }

  return {
    imageCover: coverTask?.filename,
    images: galleryTasks?.map(({ filename }) => filename),
  };
};
