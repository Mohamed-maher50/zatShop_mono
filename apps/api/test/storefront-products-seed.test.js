import { afterAll, beforeAll, describe, expect, test } from "@jest/globals";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";

import { CategoryModel } from "../models/categoryModel.js";
import { ProductModel } from "../models/productModel.js";
import { seedStorefrontProducts } from "../seed-data/storefront-products.js";
import SubCategory from "../models/subCategoryModel.js";

let mongoServer;
beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
});
afterAll(async () => {
  await mongoose.disconnect();
  if (mongoServer) await mongoServer.stop();
});

describe("storefront product seed", () => {
  test("keeps every seeded category image in the API static directory", () => {
    const slugs = [
      "home-tools",
      "beauty-products",
      "cleaning-supplies",
      "antiques",
      "electrical-appliances",
      "accessories",
      "toys",
    ];

    for (const slug of slugs) {
      expect(
        existsSync(
          fileURLToPath(
            new URL(`../uploads/categories/${slug}.png`, import.meta.url),
          ),
        ),
      ).toBe(true);
    }
  });

  test("keeps only the configured categories and their products", async () => {
    const first = await seedStorefrontProducts();
    await ProductModel.updateOne(
      { slug: "storefront-home-tools-1" },
      { $set: { title: "Old product" } },
    );
    await CategoryModel.updateOne(
      { slug: "home-tools" },
      { $set: { name: "Old category" } },
    );

    const oldCategory = await CategoryModel.create({
      name: "Old category to remove",
      slug: "mugs",
    });
    const oldProduct = await ProductModel.create({
      category: oldCategory._id,
      description: "Old category product that should be removed.",
      imageCover: { url: "/categories/home-tools.png" },
      images: [{ url: "/categories/home-tools.png" }],
      price: 100,
      slug: "storefront-mugs-1",
      stock: 1,
      title: "Old storefront mug",
    });
    await SubCategory.create({
      category: oldCategory._id,
      name: "Old category subcategory",
      slug: "old-category-subcategory",
    });

    const second = await seedStorefrontProducts();
    expect(first).toEqual({
      created: 42,
      removed: { categories: 0, products: 0, subcategories: 0 },
      total: 42,
      updated: 0,
    });
    expect(second).toEqual({
      created: 0,
      removed: { categories: 1, products: 1, subcategories: 1 },
      total: 42,
      updated: 42,
    });
    expect(await CategoryModel.countDocuments()).toBe(7);
    expect(await ProductModel.countDocuments()).toBe(42);
    expect(await ProductModel.exists({ _id: oldProduct._id })).toBeNull();
    expect(await SubCategory.countDocuments()).toBe(0);
    expect(
      (
        await ProductModel.findOne({ slug: "storefront-home-tools-1" })
          .select("title")
          .lean()
      )?.title,
    ).toBe("طقم أدوات مطبخ سيليكون");
    expect((await CategoryModel.findOne({ slug: "home-tools" }))?.name).toBe(
      "أدوات منزلية",
    );
  });
});
