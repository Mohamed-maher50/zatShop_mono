import { afterAll, beforeAll, describe, expect, test } from "@jest/globals";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";

import { CategoryModel } from "../models/categoryModel.js";
import { ProductModel } from "../models/productModel.js";
import { seedStorefrontProducts } from "../seed-data/storefront-products.js";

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
  test("creates products for the homepage collections without duplicates", async () => {
    const first = await seedStorefrontProducts();
    const second = await seedStorefrontProducts();

    expect(first).toEqual({ created: 25, total: 25 });
    expect(second).toEqual({ created: 0, total: 25 });
    expect(await CategoryModel.countDocuments()).toBe(4);
    expect(await ProductModel.countDocuments()).toBe(25);

    const mugs = await CategoryModel.findOne({ slug: "mugs" });
    const gifts = await CategoryModel.findOne({ slug: "gifts" });
    expect(await ProductModel.countDocuments({ category: mugs?._id })).toBe(8);
    expect(await ProductModel.countDocuments({ category: gifts?._id })).toBe(6);
  });
});
