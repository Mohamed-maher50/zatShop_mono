import {
  afterEach,
  beforeEach,
  describe,
  expect,
  jest,
  test,
} from "@jest/globals";
import express from "express";
import jwt from "jsonwebtoken";
import { access, rm } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import request from "supertest";

import { globalError } from "../middlewares/errorMiddleware.js";
import { CategoryModel as Category } from "../models/categoryModel.js";
import Product from "../models/productModel.js";
import User from "../models/userModel.js";
import {
  MAX_IMAGE_UPLOAD_BYTES,
  MAX_PRODUCT_GALLERY_IMAGES,
} from "../schemas/uploads/imageUpload.schema.js";

process.env.GOOGLE_CLIENT_ID = "test-client-id";
process.env.JWT_SECRET = "test-product-upload-secret";
process.env.JWT_EXPIRES_IN = "1h";
process.env.NODE_ENV = "test";

const { default: productRouter } = await import("../routes/productRoute.js");
const app = express();
const uploadedPaths = new Set();
const categoryId = "507f1f77bcf86cd799439011";
const productId = "507f1f77bcf86cd799439012";
const token = jwt.sign(
  { id: "507f1f77bcf86cd799439013" },
  process.env.JWT_SECRET,
);
const messages = {
  "errors.imageTooLarge": "يجب ألا يتجاوز حجم الصورة 5 ميجابايت.",
  "errors.validation": "بيانات الطلب غير صالحة.",
};
const productFields = {
  category: categoryId,
  description: "  Product description  ",
  isFreeShipping: "false",
  price: "125.5",
  stock: "5",
  title: "  Test Product  ",
};
const existingImage = {
  id: "existing.jpg",
  url: "https://example.com/existing.jpg",
};
const png = await sharp({
  create: { background: "white", channels: 3, height: 1200, width: 1200 },
})
  .png()
  .toBuffer();

app.use(express.json());
app.use((req, _res, next) => {
  req.t = (key) => messages[key] ?? key;
  next();
});
app.use("/api/v1/products", productRouter);
app.use(globalError);

const trackUploads = (body) => {
  for (const image of [body.imageCover, ...(body.images ?? [])]) {
    if (image?.id?.startsWith("product-")) {
      uploadedPaths.add(
        fileURLToPath(
          new URL("../uploads/products/" + image.id, import.meta.url),
        ),
      );
    }
  }
};

const createRequest = (fields = {}) => {
  const upload = request(app)
    .post("/api/v1/products")
    .auth(token, { type: "bearer" });
  for (const [field, value] of Object.entries({
    ...productFields,
    ...fields,
  })) {
    upload.field(field, value);
  }
  return upload;
};

beforeEach(() => {
  jest.restoreAllMocks();
  jest.spyOn(User, "findById").mockReturnValue({
    select: jest.fn().mockResolvedValue({ role: "admin" }),
  });
  jest.spyOn(Category, "exists").mockResolvedValue({ _id: categoryId });
  jest.spyOn(Product, "create").mockImplementation(async (body) => {
    trackUploads(body);
    const product = new Product(body);
    await product.validate();
    return product;
  });
  jest.spyOn(Product, "findById").mockImplementation(async () => {
    const product = new Product({
      ...productFields,
      _id: productId,
      imageCover: existingImage,
      images: [existingImage],
      slug: "test-product",
    });
    jest.spyOn(product, "save").mockImplementation(async () => {
      trackUploads(product.toObject());
      await product.validate();
      return product;
    });
    return product;
  });
});

afterEach(async () => {
  await Promise.all(
    [...uploadedPaths].map((filename) => rm(filename, { force: true })),
  );
  uploadedPaths.clear();
});

describe("product data and image upload", () => {
  test("reports missing images using the global validation envelope", async () => {
    const response = await createRequest().expect(400);
    expect(response.body).toMatchObject({
      errors: {
        "body.imageCover": [expect.any(String)],
        "body.images": [expect.any(String)],
      },
      message: messages["errors.validation"],
      status: "fail",
    });
    expect(Product.create).not.toHaveBeenCalled();
  });

  test("reports invalid MIME types using the same field paths", async () => {
    const response = await createRequest()
      .attach("imageCover", Buffer.from("text"), "cover.txt")
      .expect(400);
    expect(response.body.errors).toEqual({
      "body.imageCover": ["يجب أن يكون الملف صورة."],
    });
  });

  test("reports oversized images using the same field paths", async () => {
    const response = await createRequest()
      .attach("images", Buffer.alloc(MAX_IMAGE_UPLOAD_BYTES + 1), "large.png")
      .expect(400);
    expect(response.body.errors).toEqual({
      "body.images": [messages["errors.imageTooLarge"]],
    });
  });

  test("rejects more than five gallery images before persistence", async () => {
    const upload = createRequest();
    for (let index = 0; index <= MAX_PRODUCT_GALLERY_IMAGES; index += 1) {
      upload.attach("images", png, "gallery-" + index + ".png");
    }
    const response = await upload.expect(400);
    expect(response.body.errors["body.images"]).toEqual([expect.any(String)]);
    expect(Product.create).not.toHaveBeenCalled();
  });

  test("creates the product and optimized images in one multipart request", async () => {
    const response = await createRequest()
      .attach("imageCover", png, "cover.png")
      .attach("images", png, "gallery.png")
      .expect(201);
    expect(response.body.data).toMatchObject({
      category: categoryId,
      description: "Product description",
      isFreeShipping: false,
      price: 125.5,
      slug: "test-product",
      stock: 5,
      title: "Test Product",
    });
    const { imageCover, images } = response.body.data;
    expect(imageCover.id).toMatch(/^product-.*-cover\.jpeg$/);
    expect(images).toHaveLength(1);
    expect(images[0].id).toMatch(/^product-.*-1\.jpeg$/);
    for (const { id, url } of [imageCover, ...images]) {
      expect(url).toBe("http://" + response.request.host + "/products/" + id);
    }
    const metadata = await Promise.all(
      [...uploadedPaths].map((filename) => sharp(filename).metadata()),
    );
    expect(metadata).toMatchObject([
      { format: "jpeg", height: 1000, width: 1000 },
      { format: "jpeg", height: 500, width: 500 },
    ]);
  });

  test.each([
    [{ stock: " " }, "body.stock"],
    [{ priceAfterDiscount: "125.5" }, "body.priceAfterDiscount"],
    [{ isFreeShipping: "invalid" }, "body.isFreeShipping"],
  ])(
    "validates form fields before saving the product: %s",
    async (fields, errorField) => {
      const response = await createRequest(fields)
        .attach("imageCover", png, "cover.png")
        .attach("images", png, "gallery.png")
        .expect(400);
      expect(response.body.errors[errorField]).toEqual([expect.any(String)]);
      expect(Product.create).not.toHaveBeenCalled();
    },
  );

  test("still accepts JSON containing existing image metadata", async () => {
    const response = await request(app)
      .post("/api/v1/products")
      .auth(token, { type: "bearer" })
      .send({
        ...productFields,
        imageCover: existingImage,
        images: [existingImage],
        isFreeShipping: false,
        price: 100,
        stock: 2,
      })
      .expect(201);
    expect(response.body.data.imageCover.url).toBe(existingImage.url);
    expect(response.body.data.images[0].url).toBe(existingImage.url);
  });

  test("updates a cover with product data while keeping the existing gallery", async () => {
    const response = await request(app)
      .put("/api/v1/products/" + productId)
      .auth(token, { type: "bearer" })
      .field("title", "  Updated Product  ")
      .attach("imageCover", png, "replacement.png")
      .expect(200);
    expect(response.body.data).toMatchObject({
      imageCover: { id: expect.stringMatching(/-cover\.jpeg$/) },
      images: [existingImage],
      slug: "updated-product",
      title: "Updated Product",
    });
  });

  test("updates product data without requiring new images", async () => {
    const response = await request(app)
      .put("/api/v1/products/" + productId)
      .auth(token, { type: "bearer" })
      .field("stock", "2")
      .field("isFreeShipping", "false")
      .expect(200);
    expect(response.body.data).toMatchObject({
      imageCover: existingImage,
      images: [existingImage],
      isFreeShipping: false,
      stock: 2,
    });
    expect(uploadedPaths.size).toBe(0);
  });

  test("replaces gallery images without requiring a new cover", async () => {
    const response = await request(app)
      .put("/api/v1/products/" + productId)
      .auth(token, { type: "bearer" })
      .attach("images", png, "replacement.png")
      .expect(200);
    expect(response.body.data).toMatchObject({
      imageCover: existingImage,
      images: [{ id: expect.stringMatching(/-1\.jpeg$/) }],
    });
  });

  test("rejects empty updates", async () => {
    await request(app)
      .put("/api/v1/products/" + productId)
      .auth(token, { type: "bearer" })
      .send({})
      .expect(400);
    expect(Product.findById).not.toHaveBeenCalled();
  });

  test("removes uploaded files when product persistence fails", async () => {
    Product.create.mockImplementation(async (body) => {
      trackUploads(body);
      throw new Error("Database write failed");
    });
    await createRequest()
      .attach("imageCover", png, "cover.png")
      .attach("images", png, "gallery.png")
      .expect(500);
    expect(uploadedPaths.size).toBe(2);
    for (const filename of uploadedPaths) {
      await expect(access(filename)).rejects.toMatchObject({ code: "ENOENT" });
    }
  });

  test("no longer exposes the standalone image-upload route", async () => {
    await request(app)
      .post("/api/v1/products/images")
      .auth(token, { type: "bearer" })
      .expect(404);
  });
});
