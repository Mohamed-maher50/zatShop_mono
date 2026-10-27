import { mkdir, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

import mongoose from "mongoose";
import sharp from "sharp";

import Category from "../models/categoryModel.js";

const storefrontCategories = [
  { image: "home-tools.png", name: "أدوات منزلية", slug: "home-tools" },
  {
    image: "beauty-products.png",
    name: "مستحضرات",
    slug: "beauty-products",
  },
  { image: "printed-goods.png", name: "مطبوعات", slug: "printed-goods" },
  { image: "antiques.png", name: "أنتيكات", slug: "antiques" },
  {
    image: "cleaning-supplies.png",
    name: "منظفات",
    slug: "cleaning-supplies",
  },
  {
    image: "office-supplies.png",
    name: "أدوات مكتبية",
    slug: "office-supplies",
  },
  { image: "accessories.png", name: "إكسسوارات", slug: "accessories" },
  {
    image: "electrical-appliances.png",
    name: "أجهزة كهربائية",
    slug: "electrical-appliances",
  },
] as const;

const sourceImagesDirectory = fileURLToPath(
  new URL("../../web/public/categories/", import.meta.url),
);
const uploadDirectory = fileURLToPath(
  new URL("../uploads/categories/", import.meta.url),
);

const databaseUri = process.env.DB_URI;

if (!databaseUri) {
  throw new Error("DB_URI must be configured to seed storefront categories.");
}

await mkdir(uploadDirectory, { recursive: true });
await mongoose.connect(databaseUri);

try {
  for (const category of storefrontCategories) {
    const filename = `storefront-${category.slug}.jpeg`;
    const source = await readFile(path.join(sourceImagesDirectory, category.image));

    await sharp(source)
      .resize(500, 500, { fit: "cover" })
      .jpeg({ quality: 90 })
      .toFile(path.join(uploadDirectory, filename));

    await Category.findOneAndUpdate(
      { slug: category.slug },
      {
        $set: {
          image: `/categories/${filename}`,
          name: category.name,
          slug: category.slug,
        },
      },
      {
        returnDocument: "after",
        runValidators: true,
        setDefaultsOnInsert: true,
        upsert: true,
      },
    );
  }

  console.log(`Seeded ${storefrontCategories.length} storefront categories.`);
} finally {
  await mongoose.disconnect();
}
