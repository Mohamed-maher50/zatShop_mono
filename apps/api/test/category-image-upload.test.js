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
import User from "../models/userModel.js";
import { MAX_IMAGE_UPLOAD_BYTES } from "../schemas/uploads/imageUpload.schema.js";

process.env.GOOGLE_CLIENT_ID = "test-client-id";
process.env.JWT_SECRET = "test-category-upload-secret";
process.env.JWT_EXPIRES_IN = "1h";
process.env.NODE_ENV = "test";

const { default: categoryRouter } = await import("../routes/categoryRoute.js");
const categoryId = "507f1f77bcf86cd799439011";
const token = jwt.sign(
  { id: "507f1f77bcf86cd799439012" },
  process.env.JWT_SECRET,
);
const existingImage = "https://example.com/existing.jpg";
const uploadsDirectory = fileURLToPath(
  new URL("../uploads/categories/", import.meta.url),
);
const uploadedPaths = new Set();
const messages = {
  "errors.validation": "بيانات الطلب غير صالحة.",
  "errors.imageTooLarge": "يجب ألا يتجاوز حجم الصورة 5 ميجابايت.",
};
const png = await sharp({
  create: { background: "white", channels: 3, height: 800, width: 800 },
})
  .png()
  .toBuffer();
const app = express();

app.use(express.json());
app.use((req, _res, next) => {
  req.t = (key) => messages[key] ?? key;
  next();
});
app.use("/categories", express.static(uploadsDirectory));
app.use("/api/v1/categories", categoryRouter);
app.use(globalError);

const trackUpload = (image) => {
  if (
    image &&
    image !== existingImage &&
    image.includes("/categories/category-")
  ) {
    const filename = new URL(image).pathname.split("/").at(-1);
    uploadedPaths.add(
      fileURLToPath(
        new URL("../uploads/categories/" + filename, import.meta.url),
      ),
    );
  }
};

beforeEach(() => {
  jest.restoreAllMocks();
  jest.spyOn(User, "findById").mockReturnValue({
    select: jest.fn().mockResolvedValue({ role: "admin" }),
  });
  jest.spyOn(Category, "create").mockImplementation(async (body) => {
    trackUpload(body.image);
    const category = new Category(body);
    await category.validate();
    return category;
  });
  jest.spyOn(Category, "findById").mockImplementation(async () => {
    const category = new Category({
      _id: categoryId,
      image: existingImage,
      name: "Original Category",
      slug: "original-category",
    });
    jest.spyOn(category, "save").mockImplementation(async () => {
      trackUpload(category.image);
      await category.validate();
      return category;
    });
    return category;
  });
});

afterEach(async () => {
  await Promise.all(
    [...uploadedPaths].map((filename) => rm(filename, { force: true })),
  );
  uploadedPaths.clear();
});

describe("category image", () => {
  test("preserves a transparent PNG category icon", async () => {
    const transparentIcon = await sharp(
      Buffer.from(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M4 12h16" stroke="#71717a" fill="none"/></svg>',
      ),
    )
      .png()
      .toBuffer();
    const response = await request(app)
      .post("/api/v1/categories")
      .auth(token, { type: "bearer" })
      .field("name", "Icon Category")
      .attach("image", transparentIcon, "icon.png")
      .expect(201);
    const filename = response.body.data.image;
    const imagePath = fileURLToPath(
      new URL(`../uploads/categories/${filename}`, import.meta.url),
    );
    try {
      expect(filename).toMatch(/\.png$/);
      expect(await sharp(imagePath).metadata()).toMatchObject({
        format: "png",
        hasAlpha: true,
      });
    } finally {
      await rm(imagePath, { force: true });
    }
  });

  test("creates a category and a publicly accessible JPEG in one request", async () => {
    const response = await request(app)
      .post("/api/v1/categories")
      .auth(token, { type: "bearer" })
      .field("name", "  Electronics  ")
      .attach("image", png, "category.png")
      .expect(201);

    expect(response.body.data).toMatchObject({
      name: "Electronics",
      slug: "electronics",
    });
    expect(response.body.data.image).toMatch(
      /\/categories\/category-.*\.jpeg$/,
    );
    const [filename] = uploadedPaths;
    expect(await sharp(filename).metadata()).toMatchObject({
      format: "jpeg",
      height: 500,
      width: 500,
    });
    await request(app)
      .get(new URL(response.body.data.image).pathname)
      .expect("Content-Type", /image\/jpeg/)
      .expect(200);
  });

  test("requires an image when creating a category", async () => {
    const response = await request(app)
      .post("/api/v1/categories")
      .auth(token, { type: "bearer" })
      .field("name", "Electronics")
      .expect(400);
    expect(response.body).toMatchObject({
      errors: { "body.image": [expect.any(String)] },
      message: messages["errors.validation"],
      status: "fail",
    });
    expect(Category.create).not.toHaveBeenCalled();
  });

  test("also enforces image presence in the persistence model", async () => {
    const category = new Category({ name: "Missing Image" });
    await expect(category.validate()).rejects.toHaveProperty("errors.image");
  });

  test("still accepts and trims an existing image URL", async () => {
    const response = await request(app)
      .post("/api/v1/categories")
      .auth(token, { type: "bearer" })
      .send({ name: "Electronics", image: "  " + existingImage + "  " })
      .expect(201);
    expect(response.body.data.image).toBe(existingImage);
    expect(uploadedPaths.size).toBe(0);
  });

  test("replaces the image without requiring a new name", async () => {
    const response = await request(app)
      .put("/api/v1/categories/" + categoryId)
      .auth(token, { type: "bearer" })
      .attach("image", png, "replacement.png")
      .expect(200);
    expect(response.body.data.name).toBe("Original Category");
    expect(response.body.data.image).toMatch(
      /\/categories\/category-.*\.jpeg$/,
    );
  });

  test("keeps the existing image when updating only the name", async () => {
    const response = await request(app)
      .put("/api/v1/categories/" + categoryId)
      .auth(token, { type: "bearer" })
      .field("name", "Updated Category")
      .expect(200);
    expect(response.body.data).toMatchObject({
      name: "Updated Category",
      slug: "updated-category",
      image: existingImage,
    });
    expect(uploadedPaths.size).toBe(0);
  });

  test("rejects empty updates", async () => {
    await request(app)
      .put("/api/v1/categories/" + categoryId)
      .auth(token, { type: "bearer" })
      .send({})
      .expect(400);
    expect(Category.findById).not.toHaveBeenCalled();
  });

  test("rejects non-image uploads with the shared field format", async () => {
    const response = await request(app)
      .post("/api/v1/categories")
      .auth(token, { type: "bearer" })
      .field("name", "Electronics")
      .attach("image", Buffer.from("text"), "category.txt")
      .expect(400);
    expect(response.body.errors).toEqual({
      "body.image": ["يجب أن يكون الملف صورة."],
    });
    expect(Category.create).not.toHaveBeenCalled();
  });

  test("rejects images larger than 5 MiB", async () => {
    const response = await request(app)
      .post("/api/v1/categories")
      .auth(token, { type: "bearer" })
      .field("name", "Electronics")
      .attach("image", Buffer.alloc(MAX_IMAGE_UPLOAD_BYTES + 1), "large.png")
      .expect(400);
    expect(response.body.errors).toEqual({
      "body.image": [messages["errors.imageTooLarge"]],
    });
  });

  test("rejects multiple category images", async () => {
    const response = await request(app)
      .post("/api/v1/categories")
      .auth(token, { type: "bearer" })
      .field("name", "Electronics")
      .attach("image", png, "first.png")
      .attach("image", png, "second.png")
      .expect(400);
    expect(response.body.errors["body.image"]).toEqual([expect.any(String)]);
    expect(Category.create).not.toHaveBeenCalled();
  });

  test("cleans up uploaded files when category creation fails", async () => {
    Category.create.mockImplementation(async (body) => {
      trackUpload(body.image);
      throw new Error("Database write failed");
    });
    await request(app)
      .post("/api/v1/categories")
      .auth(token, { type: "bearer" })
      .field("name", "Electronics")
      .attach("image", png, "category.png")
      .expect(500);
    expect(uploadedPaths.size).toBe(1);
    for (const filename of uploadedPaths) {
      await expect(access(filename)).rejects.toMatchObject({ code: "ENOENT" });
    }
  });
});
