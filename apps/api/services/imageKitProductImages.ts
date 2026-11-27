import ImageKit, { toFile } from "@imagekit/nodejs";
import sharp from "sharp";

import { ApiError } from "../utils/apiError.js";

const MAX_PRODUCT_IMAGE_BYTES = 150 * 1024;

export interface ProductImage {
  id: string;
  url: string;
}

const credentials = () => {
  const privateKey = process.env.IMAGE_KIT_PRIVATE_KEY;
  const endpoint = process.env.IMAGE_KIT_ENDPOINT;
  if (!privateKey || !endpoint || !endpoint.startsWith("https://")) {
    throw new ApiError("ImageKit configuration is missing", 500);
  }
  return {
    client: new ImageKit({ privateKey }),
    endpoint,
  };
};

const uploadFile = async (
  buffer: Buffer,
  filename: string,
  client: ImageKit,
): Promise<ProductImage> => {
  const result = await client.files.upload({
    file: await toFile(buffer, filename),
    fileName: filename,
    folder: "/products",
    useUniqueFileName: false,
  });
  if (!result.fileId || !result.url) {
    throw new ApiError("Invalid ImageKit upload response", 502);
  }
  return { id: result.fileId, url: result.url };
};

const encodeWithinLimit = async (
  buffer: Buffer,
  size: number,
): Promise<Buffer> => {
  const widths = [...new Set([size, 900, 800, 700, 600, 500, 400, 320])].filter(
    (width) => width <= size,
  );
  for (const width of widths) {
    for (const quality of [85, 80, 75, 70, 65]) {
      const output = await sharp(buffer)
        .resize({
          width,
          height: width,
          fit: "inside",
          withoutEnlargement: true,
        })
        .webp({ quality, effort: 6 })
        .toBuffer();
      if (output.length <= MAX_PRODUCT_IMAGE_BYTES) return output;
    }
  }
  throw new ApiError("Image cannot be reduced to 150 KB", 422);
};

export const uploadProductImage = async (
  buffer: Buffer,
  filename: string,
  size: number,
  removeBackground: boolean,
): Promise<ProductImage> => {
  const { client, endpoint } = credentials();
  if (!removeBackground) {
    const webp = await encodeWithinLimit(buffer, size);
    return uploadFile(webp, `${filename}.webp`, client);
  }
  const source = await sharp(buffer).png().toBuffer();
  const temporary = await uploadFile(source, `${filename}-source.png`, client);
  let webp: Buffer;
  try {
    const sourceUrl = new URL(temporary.url);
    const expected = new URL(endpoint);
    if (
      sourceUrl.origin !== expected.origin ||
      !sourceUrl.pathname.startsWith(expected.pathname.replace(/\/$/, "") + "/")
    ) {
      throw new ApiError("Unexpected ImageKit image URL", 502);
    }
    sourceUrl.searchParams.set("tr", "e-bgremove:f-png");
    const removed = await fetch(sourceUrl);
    if (
      !removed.ok ||
      !removed.headers.get("content-type")?.startsWith("image/")
    ) {
      throw new ApiError("ImageKit background removal failed", 502);
    }
    const cutout = Buffer.from(await removed.arrayBuffer());
    const metadata = await sharp(cutout).metadata();
    const alpha = metadata.hasAlpha
      ? await sharp(cutout).extractChannel("alpha").stats()
      : undefined;
    if (!alpha || alpha.channels[0].min === 255) {
      throw new ApiError(
        "ImageKit did not return a transparent background",
        502,
      );
    }
    webp = await encodeWithinLimit(cutout, size);
  } finally {
    await client.files.delete(temporary.id);
  }
  return uploadFile(webp, `${filename}.webp`, client);
};

export const deleteProductImages = async (
  images: readonly ProductImage[],
): Promise<void> => {
  const { client } = credentials();
  await Promise.all(images.map((image) => client.files.delete(image.id)));
};
