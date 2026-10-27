import { mkdir, rm } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

import { createImageFilename } from "../utils/images.js";

const CATEGORY_IMAGE_SIZE = 500;
const CATEGORY_IMAGE_QUALITY = 90;
const categoryUploadsDirectory = fileURLToPath(
  new URL("../uploads/categories/", import.meta.url),
);

export const removeCategoryImage = async (filename: string): Promise<void> => {
  await rm(path.join(categoryUploadsDirectory, filename), { force: true });
};

export const saveCategoryImage = async (buffer: Buffer): Promise<string> => {
  const filename = createImageFilename({
    name: "category",
    suffix: "image",
    timestamp: Date.now(),
  });

  await mkdir(categoryUploadsDirectory, { recursive: true });

  try {
    await sharp(buffer)
      .resize(CATEGORY_IMAGE_SIZE, CATEGORY_IMAGE_SIZE, {
        fit: "cover",
        withoutEnlargement: true,
      })
      .jpeg({ quality: CATEGORY_IMAGE_QUALITY })
      .toFile(path.join(categoryUploadsDirectory, filename));
  } catch (error) {
    await removeCategoryImage(filename);
    throw error;
  }

  return filename;
};
