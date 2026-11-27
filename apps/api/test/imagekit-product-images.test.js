import { afterEach, expect, jest, test } from "@jest/globals";
import sharp from "sharp";

import { uploadProductImage } from "../services/imageKitProductImages.js";

const originalFetch = global.fetch;
const originalPrivateKey = process.env.IMAGE_KIT_PRIVATE_KEY;
const originalEndpoint = process.env.IMAGE_KIT_ENDPOINT;

afterEach(() => {
  global.fetch = originalFetch;
  process.env.IMAGE_KIT_PRIVATE_KEY = originalPrivateKey;
  process.env.IMAGE_KIT_ENDPOINT = originalEndpoint;
});

test("removes the background and stores a WebP no larger than 150 KB", async () => {
  process.env.IMAGE_KIT_PRIVATE_KEY = "test-private-key";
  process.env.IMAGE_KIT_ENDPOINT = "https://ik.imagekit.io/test";
  const source = await sharp({
    create: { width: 700, height: 700, channels: 3, background: "white" },
  })
    .png()
    .toBuffer();
  const removed = await sharp({
    create: {
      width: 700,
      height: 700,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .png()
    .toBuffer();
  let finalFile;
  const calls = [];
  global.fetch = jest.fn(async (url, options) => {
    if (String(url).startsWith("data:")) return originalFetch(url, options);
    calls.push({ url: String(url), method: options?.method });
    if (String(url).includes("tr=e-bgremove"))
      return new Response(removed, {
        headers: { "content-type": "image/png" },
      });
    if (options?.method === "DELETE")
      return new Response(null, { status: 204 });
    const file = options.body.get("file");
    if (file.name.endsWith(".webp")) {
      finalFile = Buffer.from(await file.arrayBuffer());
      return Response.json({
        fileId: "final-id",
        url: "https://ik.imagekit.io/test/products/final.webp",
      });
    }
    return Response.json({
      fileId: "source-id",
      url: "https://ik.imagekit.io/test/products/source.png",
    });
  });

  const result = await uploadProductImage(source, "product-cover", 1000, true);

  expect(result).toEqual({
    id: "final-id",
    url: "https://ik.imagekit.io/test/products/final.webp",
  });
  expect(
    calls
      .filter(({ url }) => !url.startsWith("data:"))
      .map(({ method }) => method),
  ).toEqual(["POST", undefined, "DELETE", "POST"]);
  expect(finalFile.length).toBeLessThanOrEqual(150 * 1024);
  expect((await sharp(finalFile).metadata()).format).toBe("webp");
});

test("deletes the temporary upload when background removal fails", async () => {
  process.env.IMAGE_KIT_PRIVATE_KEY = "test-private-key";
  process.env.IMAGE_KIT_ENDPOINT = "https://ik.imagekit.io/test";
  const source = await sharp({
    create: { width: 10, height: 10, channels: 3, background: "white" },
  })
    .png()
    .toBuffer();
  const calls = [];
  global.fetch = jest.fn(async (url, options) => {
    if (String(url).startsWith("data:")) return originalFetch(url, options);
    calls.push({ url: String(url), method: options?.method ?? "GET" });
    if (String(url).includes("tr=e-bgremove"))
      return new Response("failed", { status: 403 });
    if (options?.method === "DELETE")
      return new Response(null, { status: 204 });
    return Response.json({
      fileId: "source-id",
      url: "https://ik.imagekit.io/test/products/source.png",
    });
  });

  await expect(
    uploadProductImage(source, "product-cover", 1000, true),
  ).rejects.toThrow("ImageKit background removal failed");
  expect(
    calls
      .filter(({ url }) => !url.startsWith("data:"))
      .map(({ method }) => method),
  ).toEqual(["POST", "GET", "DELETE"]);
});

test("rejects an opaque background instead of storing it as WebP", async () => {
  process.env.IMAGE_KIT_PRIVATE_KEY = "test-private-key";
  process.env.IMAGE_KIT_ENDPOINT = "https://ik.imagekit.io/test";
  const opaque = await sharp({
    create: { width: 10, height: 10, channels: 3, background: "black" },
  })
    .png()
    .toBuffer();
  const deleted = [];
  global.fetch = jest.fn(async (url, options) => {
    if (String(url).startsWith("data:")) return originalFetch(url, options);
    if (String(url).includes("tr=e-bgremove"))
      return new Response(opaque, { headers: { "content-type": "image/png" } });
    if (options?.method === "DELETE") {
      deleted.push(String(url));
      return new Response(null, { status: 204 });
    }
    return Response.json({
      fileId: "source-id",
      url: "https://ik.imagekit.io/test/products/source.png",
    });
  });

  await expect(
    uploadProductImage(opaque, "product-cover", 1000, true),
  ).rejects.toThrow("ImageKit did not return a transparent background");
  expect(deleted).toHaveLength(1);
});

test("keeps gallery backgrounds and skips the AI transformation", async () => {
  process.env.IMAGE_KIT_PRIVATE_KEY = "test-private-key";
  process.env.IMAGE_KIT_ENDPOINT = "https://ik.imagekit.io/test";
  const opaque = await sharp({
    create: { width: 10, height: 10, channels: 3, background: "black" },
  })
    .png()
    .toBuffer();
  const urls = [];
  let finalFile;
  global.fetch = jest.fn(async (url, options) => {
    if (String(url).startsWith("data:")) return originalFetch(url, options);
    urls.push(String(url));
    finalFile = Buffer.from(await options.body.get("file").arrayBuffer());
    return Response.json({
      fileId: "gallery-id",
      url: "https://ik.imagekit.io/test/products/gallery.webp",
    });
  });

  await uploadProductImage(opaque, "gallery", 500, false);
  expect(urls).toHaveLength(1);
  expect((await sharp(finalFile).metadata()).format).toBe("webp");
});
