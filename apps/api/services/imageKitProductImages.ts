import sharp from "sharp";

import { ApiError } from "../utils/apiError.js";

const MAX_PRODUCT_IMAGE_BYTES = 150 * 1024;
const IMAGEKIT_UPLOAD_URL = "https://upload.imagekit.io/api/v1/files/upload";
const IMAGEKIT_FILES_URL = "https://api.imagekit.io/v1/files";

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
    authorization: `Basic ${Buffer.from(`${privateKey}:`).toString("base64")}`,
    endpoint,
  };
};

const deleteFile = async (fileId: string, authorization: string) => {
  const response = await fetch(
    `${IMAGEKIT_FILES_URL}/${encodeURIComponent(fileId)}`,
    {
      method: "DELETE",
      headers: { Authorization: authorization },
    },
  );
  if (!response.ok)
    throw new ApiError("Could not clean up ImageKit upload", 502);
};

const uploadFile = async (
  buffer: Buffer,
  filename: string,
  authorization: string,
): Promise<ProductImage> => {
  const form = new FormData();
  form.append("file", new Blob([new Uint8Array(buffer)]), filename);
  form.append("fileName", filename);
  form.append("folder", "/products");
  form.append("useUniqueFileName", "false");
  const response = await fetch(IMAGEKIT_UPLOAD_URL, {
    method: "POST",
    headers: { Authorization: authorization },
    body: form,
  });
  if (!response.ok) throw new ApiError("ImageKit upload failed", 502);
  const result: unknown = await response.json();
  if (
    !result ||
    typeof result !== "object" ||
    !("fileId" in result) ||
    !("url" in result) ||
    typeof result.fileId !== "string" ||
    typeof result.url !== "string"
  ) {
    throw new ApiError("Invalid ImageKit upload response", 502);
  }
  return { id: result.fileId, url: result.url };
};

const encodeWithinLimit = async (
  buffer: Buffer,
  size: number,
): Promise<Buffer> => {
  for (const width of [size, 800, 600, 400, 300]) {
    for (const quality of [80, 65, 50, 35, 20]) {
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
): Promise<ProductImage> => {
  const { authorization, endpoint } = credentials();
  const source = await sharp(buffer).png().toBuffer();
  const temporary = await uploadFile(
    source,
    `${filename}-source.png`,
    authorization,
  );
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
    sourceUrl.searchParams.set("tr", "e-bgremove");
    const removed = await fetch(sourceUrl);
    if (
      !removed.ok ||
      !removed.headers.get("content-type")?.startsWith("image/")
    ) {
      throw new ApiError("ImageKit background removal failed", 502);
    }
    webp = await encodeWithinLimit(
      Buffer.from(await removed.arrayBuffer()),
      size,
    );
  } finally {
    await deleteFile(temporary.id, authorization);
  }
  return uploadFile(webp, `${filename}.webp`, authorization);
};

export const deleteProductImages = async (
  images: readonly ProductImage[],
): Promise<void> => {
  const { authorization } = credentials();
  await Promise.all(images.map((image) => deleteFile(image.id, authorization)));
};
