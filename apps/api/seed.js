import mongoose from "mongoose";
import slugify from "slugify";

import Brand from "./models/brandModel.js";
import Category from "./models/categoryModel.js";
import productModel from "./models/productModel.js";
import SubCategory from "./models/subCategoryModel.js";

const uid = () =>
  `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

export const seedBrands = async () => {
  await Brand.deleteMany();
  await Brand.insertMany(
    [
      [
        "Apple",
        "https://upload.wikimedia.org/wikipedia/commons/f/fa/Apple_logo_black.svg",
      ],
      [
        "Samsung",
        "https://upload.wikimedia.org/wikipedia/commons/2/24/Samsung_Logo.svg",
      ],
      [
        "Nike",
        "https://upload.wikimedia.org/wikipedia/commons/a/a6/Logo_NIKE.svg",
      ],
      [
        "Sony",
        "https://upload.wikimedia.org/wikipedia/commons/c/ca/Sony_logo.svg",
      ],
    ].map(([name, image]) => ({
      image,
      name,
      slug: `${slugify(name, { lower: true })}-${uid()}`,
    })),
  );
};

export const seedCategories = async () => {
  await SubCategory.deleteMany();
  await Category.deleteMany();
  for (const categoryData of [
    {
      image: "https://images.unsplash.com/photo-1518770660439-4636190af475",
      name: "Electronics",
      subs: ["Mobiles", "Laptops", "Headphones"],
    },
    {
      image: "https://images.unsplash.com/photo-1521335629791-ce4aec67dd47",
      name: "Fashion",
      subs: ["Shoes", "Accessories"],
    },
  ]) {
    const category = await Category.create({
      image: categoryData.image,
      name: `${categoryData.name} ${uid()}`,
      slug: `${slugify(categoryData.name, { lower: true })}-${uid()}`,
    });
    await SubCategory.insertMany(
      categoryData.subs.map((name) => ({
        category: category._id,
        name: `${name} ${uid()}`,
        slug: `${slugify(name, { lower: true })}-${uid()}`,
      })),
    );
  }
};

export const seedProducts = async () => {
  const electronics = await Category.findOne({ slug: /electronics/ });
  const mobiles = await SubCategory.findOne({ slug: /mobiles/ });
  const headphones = await SubCategory.findOne({ slug: /headphones/ });
  const shoes = await SubCategory.findOne({ slug: /shoes/ });
  const apple = await Brand.findOne({ slug: /apple/ });
  const sony = await Brand.findOne({ slug: /sony/ });
  const nike = await Brand.findOne({ slug: /nike/ });

  await productModel.insertMany([
    {
      brand: apple._id,
      category: electronics._id,
      description: "Apple flagship phone with a professional camera system.",
      imageCover: {
        url: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9",
      },
      images: [
        { url: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9" },
      ],
      isFreeShipping: true,
      price: 1399,
      ratingsAverage: 4.9,
      ratingsQuantity: 250,
      slug: slugify(`iphone-15-pro-max-${uid()}`, { lower: true }),
      sold: 55,
      stock: 90,
      subcategory: [mobiles._id],
      title: "iPhone 15 Pro Max",
    },
    {
      brand: sony._id,
      category: electronics._id,
      description:
        "Wireless noise-cancelling headphones for focused listening.",
      imageCover: {
        url: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e",
      },
      images: [
        { url: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e" },
      ],
      isFreeShipping: true,
      price: 399,
      priceAfterDiscount: 349,
      ratingsAverage: 4.8,
      ratingsQuantity: 150,
      slug: slugify(`sony-wh-1000xm5-${uid()}`, { lower: true }),
      sold: 80,
      stock: 120,
      subcategory: [headphones._id],
      title: "Sony WH-1000XM5",
    },
    {
      brand: nike._id,
      category: electronics._id,
      description:
        "A lightweight running shoe with responsive everyday cushioning.",
      imageCover: {
        url: "https://images.unsplash.com/photo-1542291026-7eec264c27ff",
      },
      images: [
        { url: "https://images.unsplash.com/photo-1542291026-7eec264c27ff" },
      ],
      isFreeShipping: true,
      price: 145,
      ratingsAverage: 4.7,
      ratingsQuantity: 120,
      slug: slugify(`nike-air-zoom-${uid()}`, { lower: true }),
      sold: 40,
      stock: 42,
      subcategory: [shoes._id],
      title: "Nike Air Zoom Pegasus",
    },
  ]);
};

export const runSeed = async () => {
  await seedProducts();
  await mongoose.disconnect();
};
