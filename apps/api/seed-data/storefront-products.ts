import { fileURLToPath } from "node:url";

import mongoose from "mongoose";

import { CategoryModel } from "../models/categoryModel.js";
import { ProductModel } from "../models/productModel.js";

interface SeedVariant {
  slug: string;
  title: string;
  price: number;
  priceAfterDiscount?: number;
}

interface SeedCollection {
  slug: string;
  name: string;
  categoryImage: string;
  productImage: string;
  description: string;
  products: readonly SeedVariant[];
}

const storefrontCollections: readonly SeedCollection[] = [
  {
    slug: "mugs",
    name: "Mugs",
    categoryImage: "/home/categories/mugs-scene.png",
    productImage: "/home/products/mug.png",
    description: "A ceramic cup made for everyday coffee and tea rituals.",
    products: [
      {
        slug: "storefront-mug-espresso",
        title: "Everyday mug — Espresso",
        price: 220,
      },
      {
        slug: "storefront-mug-coffee",
        title: "Everyday mug — Coffee",
        price: 280,
      },
      {
        slug: "storefront-mug-latte",
        title: "Everyday mug — Latte",
        price: 320,
      },
      { slug: "storefront-mug-tea", title: "Everyday mug — Tea", price: 340 },
      {
        slug: "storefront-mug-pair",
        title: "Everyday mugs — Set of two",
        price: 520,
        priceAfterDiscount: 480,
      },
      {
        slug: "storefront-mug-four",
        title: "Everyday mugs — Set of four",
        price: 980,
        priceAfterDiscount: 890,
      },
      { slug: "storefront-mug-tall", title: "Everyday mug — Tall", price: 360 },
      {
        slug: "storefront-mug-small",
        title: "Everyday mug — Small",
        price: 250,
      },
    ],
  },
  {
    slug: "decor",
    name: "Decor",
    categoryImage: "/home/categories/decor-scene.png",
    productImage: "/home/products/artisan-vase.jpg",
    description: "A sculptural stoneware vase for considered spaces.",
    products: [
      {
        slug: "storefront-vase-petite",
        title: "Artisan vase — Petite",
        price: 520,
      },
      {
        slug: "storefront-vase-classic",
        title: "Artisan vase — Classic",
        price: 720,
      },
      {
        slug: "storefront-vase-tall",
        title: "Artisan vase — Tall",
        price: 890,
      },
      {
        slug: "storefront-vase-statement",
        title: "Artisan vase — Statement",
        price: 1050,
      },
      {
        slug: "storefront-vase-pair",
        title: "Artisan vases — Pair",
        price: 1290,
        priceAfterDiscount: 1190,
      },
      {
        slug: "storefront-vase-textured",
        title: "Artisan vase — Textured",
        price: 780,
      },
    ],
  },
  {
    slug: "self-care",
    name: "Self-care",
    categoryImage: "/home/self-care.webp",
    productImage: "/home/products/self-care.png",
    description: "A thoughtful set for a slower daily ritual.",
    products: [
      {
        slug: "storefront-ritual-discovery",
        title: "Slow Sunday — Discovery set",
        price: 490,
      },
      {
        slug: "storefront-ritual-evening",
        title: "Slow Sunday — Evening ritual",
        price: 690,
      },
      {
        slug: "storefront-ritual-weekend",
        title: "Slow Sunday — Weekend set",
        price: 890,
      },
      {
        slug: "storefront-ritual-complete",
        title: "Slow Sunday — Complete ritual",
        price: 1190,
      },
      {
        slug: "storefront-ritual-pair",
        title: "Slow Sunday — Ritual pair",
        price: 990,
        priceAfterDiscount: 920,
      },
    ],
  },
  {
    slug: "gifts",
    name: "Thoughtful gifts",
    categoryImage: "/home/categories/gifting-scene-v2.png",
    productImage: "/home/products/gift-box.png",
    description: "A ready-to-give box of useful, beautiful everyday pieces.",
    products: [
      {
        slug: "storefront-gift-little",
        title: "Signature gift box — Little",
        price: 650,
      },
      {
        slug: "storefront-gift-classic",
        title: "Signature gift box — Classic",
        price: 950,
      },
      {
        slug: "storefront-gift-home",
        title: "Signature gift box — For the home",
        price: 1250,
      },
      {
        slug: "storefront-gift-ritual",
        title: "Signature gift box — Daily ritual",
        price: 1390,
      },
      {
        slug: "storefront-gift-grand",
        title: "Signature gift box — Grand",
        price: 1790,
      },
      {
        slug: "storefront-gift-pair",
        title: "Signature gift boxes — Pair",
        price: 1850,
        priceAfterDiscount: 1690,
      },
    ],
  },
];

export async function seedStorefrontProducts() {
  let created = 0;

  for (const collection of storefrontCollections) {
    const category = await CategoryModel.findOneAndUpdate(
      { slug: collection.slug },
      {
        $setOnInsert: {
          slug: collection.slug,
          name: collection.name,
          image: collection.categoryImage,
        },
      },
      {
        returnDocument: "after",
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      },
    );

    if (!category) {
      throw new Error(`Unable to seed category ${collection.slug}`);
    }

    const result = await ProductModel.bulkWrite(
      collection.products.map((product, index) => ({
        updateOne: {
          filter: { slug: product.slug },
          update: {
            $setOnInsert: {
              slug: product.slug,
              title: product.title,
              description: collection.description,
              category: category._id,
              imageCover: { url: collection.productImage },
              images: [{ url: collection.productImage, alt: product.title }],
              price: product.price,
              priceAfterDiscount: product.priceAfterDiscount,
              stock: 20 + index * 3,
              sold: 8 + index * 4,
              ratingsAverage: 4.5 + (index % 5) * 0.1,
              ratingsQuantity: 12 + index * 7,
              isFreeShipping: true,
            },
          },
          upsert: true,
        },
      })),
    );
    created += result.upsertedCount;
  }

  return {
    created,
    total: storefrontCollections.reduce(
      (count, collection) => count + collection.products.length,
      0,
    ),
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const databaseUri = process.env.DB_URI;
  if (!databaseUri)
    throw new Error("DB_URI must be configured to seed storefront products.");

  try {
    await mongoose.connect(databaseUri);
    const result = await seedStorefrontProducts();
    console.log(
      `Storefront products ready: ${result.created} created, ${result.total} total in seed.`,
    );
  } finally {
    await mongoose.disconnect();
  }
}
