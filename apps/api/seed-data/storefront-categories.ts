import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

import mongoose from "mongoose";
import sharp from "sharp";

import { CategoryModel } from "../models/categoryModel.js";
import { storefrontCategoryIconArt } from "./storefront-category-icon-art.js";

const storefrontCategories = [
  { slug: "decor", name: "Decor" },
  { slug: "antique", name: "Antique" },
  { slug: "mugs", name: "Mugs" },
  { slug: "self-care", name: "Self-care" },
  { slug: "gifts", name: "Thoughtful gifts" },
  { slug: "home-tools", name: "أدوات منزلية" },
  { slug: "beauty-products", name: "مستحضرات" },
  { slug: "printed-goods", name: "مطبوعات" },
  { slug: "antiques", name: "أنتيكات" },
  { slug: "cleaning-supplies", name: "منظفات" },
  { slug: "office-supplies", name: "أدوات مكتبية" },
  { slug: "accessories", name: "إكسسوارات" },
  { slug: "electrical-appliances", name: "أجهزة كهربائية" },
] as const;

const uploadDirectory = fileURLToPath(
  new URL("../uploads/categories/", import.meta.url),
);
const databaseUri = process.env.DB_URI;

if (!databaseUri) {
  throw new Error("DB_URI must be configured to seed storefront categories.");
}

await mkdir(uploadDirectory, { recursive: true });

for (const category of storefrontCategories) {
  const art = storefrontCategoryIconArt[category.slug];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#71717a" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round">${art}</svg>`;
  await sharp(Buffer.from(svg))
    .resize(256, 256)
    .png()
    .toFile(path.join(uploadDirectory, `storefront-icon-${category.slug}.png`));
}

await mongoose.connect(databaseUri);
try {
  let created = 0;
  let upgraded = 0;
  for (const category of storefrontCategories) {
    const iconImage = `/categories/storefront-icon-${category.slug}.png`;
    const result = await CategoryModel.updateOne(
      { slug: category.slug },
      {
        $setOnInsert: {
          slug: category.slug,
          name: category.name,
          image: iconImage,
        },
      },
      { upsert: true, runValidators: true, setDefaultsOnInsert: true },
    );
    created += result.upsertedCount;

    // Replace only the photograph written by the older version of this seed.
    const previousSeedImage = `/categories/storefront-${category.slug}.jpeg`;
    const replacement = await CategoryModel.updateOne(
      { slug: category.slug, image: previousSeedImage },
      { $set: { image: iconImage } },
      { runValidators: true },
    );
    upgraded += replacement.modifiedCount;
  }
  console.log(
    `Storefront categories ready: ${created} created, ${upgraded} older seed images upgraded, ${storefrontCategories.length} total in seed.`,
  );
} finally {
  await mongoose.disconnect();
}
