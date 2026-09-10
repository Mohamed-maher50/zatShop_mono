import mongoose from "mongoose";
import slugify from "slugify";

import { dbConnection } from "./config/database.js";
import Brand from "./models/brandModel.js";
import Cart from "./models/cartModel.js";
import Category from "./models/categoryModel.js";
import Coupon from "./models/couponModel.js";
import Order from "./models/orderModel.js";
import Product from "./models/productModel.js";
import Review from "./models/reviewModel.js";
import SubCategory from "./models/subCategoryModel.js";
import User from "./models/userModel.js";

const seedPassword = "SeedPassword123!";
const seedImage = (id: string): string =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1200&q=80`;
const seedAddress = {
  address: "12 Seed Street",
  apartment: "8B",
  city: "Cairo",
  firstName: "Sara",
  governorate: "Cairo",
  lastName: "Customer",
  phone: "01000000000",
};

const findOrCreate = async <T>(
  find: () => Promise<T | null>,
  create: () => Promise<T>,
): Promise<T> => (await find()) ?? create();

const getCategory = (name: string, image: string) =>
  findOrCreate(
    () => Category.findOne({ name }),
    () =>
      Category.create({
        image,
        name,
        slug: slugify(name, { lower: true, strict: true }),
      }),
  );

const getSubCategory = (name: string, category: mongoose.Types.ObjectId) =>
  findOrCreate(
    () => SubCategory.findOne({ name }),
    () =>
      SubCategory.create({
        category,
        name,
        slug: slugify(name, { lower: true, strict: true }),
      }),
  );

const getBrand = (name: string, image: string) =>
  findOrCreate(
    () => Brand.findOne({ name }),
    () =>
      Brand.create({
        image,
        name,
        slug: slugify(name, { lower: true, strict: true }),
      }),
  );

const getUser = ({
  email,
  name,
  role,
}: {
  email: string;
  name: string;
  role: "admin" | "manager" | "user";
}) =>
  findOrCreate(
    () => User.findOne({ email }).select("+password"),
    () =>
      User.create({
        addresses: role === "user" ? [seedAddress] : [],
        email,
        name,
        password: seedPassword,
        phone: seedAddress.phone,
        role,
        slug: slugify(name, { lower: true, strict: true }),
      }),
  );

interface SeedProduct {
  brand: mongoose.Types.ObjectId;
  category: mongoose.Types.ObjectId;
  description: string;
  imageCover: string;
  options: {
    name: string;
    type: "color" | "size" | "text";
    values: string[];
  }[];
  subcategory: mongoose.Types.ObjectId;
  title: string;
  variants: {
    attributes: Record<string, string>;
    price: number;
    priceAfterDiscount?: number;
    stock: number;
  }[];
}

const getProduct = ({ imageCover, title, variants, ...product }: SeedProduct) =>
  findOrCreate(
    () => Product.findOne({ title }),
    () =>
      Product.create({
        ...product,
        imageCover: { alt: title, url: imageCover },
        images: [{ alt: title, url: imageCover }],
        isFreeShipping: true,
        subcategory: [product.subcategory],
        slug: slugify(title, { lower: true, strict: true }),
        title,
        variants: variants.map((variant) => ({
          ...variant,
          images: [{ alt: title, url: imageCover }],
        })),
      }),
  );

const resetAllEntities = async (): Promise<void> => {
  await Promise.all([
    Review.deleteMany({}),
    Order.deleteMany({}),
    Cart.deleteMany({}),
    Coupon.deleteMany({}),
  ]);
  await Product.deleteMany({});
  await Promise.all([
    SubCategory.deleteMany({}),
    Brand.deleteMany({}),
    Category.deleteMany({}),
    User.deleteMany({}),
  ]);
};

export const seedDatabase = async ({ reset = false } = {}): Promise<void> => {
  if (reset) await resetAllEntities();

  const [electronics, fashion] = await Promise.all([
    getCategory("Electronics", seedImage("photo-1518770660439-4636190af475")),
    getCategory("Fashion", seedImage("photo-1445205170230-053b83016050")),
  ]);
  const [mobiles, headphonesSubcategory, shoes] = await Promise.all([
    getSubCategory("Mobiles", electronics._id),
    getSubCategory("Headphones", electronics._id),
    getSubCategory("Shoes", fashion._id),
  ]);
  const [apple, sony, nike] = await Promise.all([
    getBrand("Apple", seedImage("photo-1611472173362-3f53dbd65d80")),
    getBrand("Sony", seedImage("photo-1505740420928-5e560c06d30e")),
    getBrand("Nike", seedImage("photo-1542291026-7eec264c27ff")),
  ]);
  const [admin, manager, customer] = await Promise.all([
    getUser({ email: "admin@zatshop.seed", name: "Seed Admin", role: "admin" }),
    getUser({
      email: "manager@zatshop.seed",
      name: "Seed Manager",
      role: "manager",
    }),
    getUser({
      email: "customer@zatshop.seed",
      name: "Sara Customer",
      role: "user",
    }),
  ]);

  const [iphone, headphones, runningShoes] = await Promise.all([
    getProduct({
      brand: apple._id!,
      category: electronics._id!,
      description:
        "Apple's flagship phone with titanium construction and a pro camera system.",
      imageCover: seedImage("photo-1511707171634-5f897ff02aa9"),
      options: [
        { name: "Color", type: "color", values: ["Black", "Blue"] },
        { name: "Storage", type: "text", values: ["256GB", "512GB"] },
      ],
      subcategory: mobiles._id,
      title: "iPhone 15 Pro Max",
      variants: [
        {
          attributes: { Color: "Black", Storage: "256GB" },
          price: 1399,
          stock: 35,
        },
        {
          attributes: { Color: "Blue", Storage: "512GB" },
          price: 1599,
          stock: 20,
        },
      ],
    }),
    getProduct({
      brand: sony._id!,
      category: electronics._id!,
      description:
        "Wireless noise-cancelling headphones designed for focused listening.",
      imageCover: seedImage("photo-1505740420928-5e560c06d30e"),
      options: [{ name: "Color", type: "color", values: ["Black", "Silver"] }],
      subcategory: headphonesSubcategory._id,
      title: "Sony WH-1000XM5",
      variants: [
        {
          attributes: { Color: "Black" },
          price: 399,
          priceAfterDiscount: 349,
          stock: 45,
        },
        { attributes: { Color: "Silver" }, price: 399, stock: 30 },
      ],
    }),
    getProduct({
      brand: nike._id!,
      category: fashion._id!,
      description:
        "A lightweight running shoe with responsive cushioning for everyday miles.",
      imageCover: seedImage("photo-1542291026-7eec264c27ff"),
      options: [{ name: "Size", type: "size", values: ["41", "42", "43"] }],
      subcategory: shoes._id,
      title: "Nike Air Zoom Pegasus",
      variants: [
        { attributes: { Size: "41" }, price: 145, stock: 18 },
        { attributes: { Size: "42" }, price: 145, stock: 24 },
      ],
    }),
  ]);

  const coupon = await findOrCreate(
    () => Coupon.findOne({ name: "WELCOME10" }),
    () =>
      Coupon.create({
        active: true,
        discount: 10,
        expire: new Date("2035-12-31T23:59:59.999Z"),
        name: "WELCOME10",
      }),
  );

  if (
    !customer.wishlist?.some((productId: mongoose.Types.ObjectId) =>
      productId.equals(iphone._id),
    )
  ) {
    customer.wishlist = [iphone._id, headphones._id];
    await customer.save();
  }

  const [iphoneVariant, headphoneVariant, shoeVariant] = [
    iphone.variants[0],
    headphones.variants[0],
    runningShoes.variants[0],
  ];
  if (!iphoneVariant || !headphoneVariant || !shoeVariant) {
    throw new Error("Seed products must include purchasable variants");
  }

  if (!(await Cart.findOne({ user: customer._id }))) {
    await Cart.create({
      coupon: coupon.name,
      couponValue: coupon.discount,
      items: [
        {
          image: iphone.imageCover.url,
          price: iphoneVariant.price,
          priceAfterDiscount: iphoneVariant.priceAfterDiscount,
          product: iphone._id,
          quantity: 1,
          title: iphone.title,
          variant: {
            attributes: iphoneVariant.attributes,
            sku: iphoneVariant.sku,
          },
          variantSku: iphoneVariant.sku,
        },
        {
          image: headphones.imageCover.url,
          price: headphoneVariant.price,
          priceAfterDiscount: headphoneVariant.priceAfterDiscount,
          product: headphones._id,
          quantity: 2,
          title: headphones.title,
          variant: {
            attributes: headphoneVariant.attributes,
            sku: headphoneVariant.sku,
          },
          variantSku: headphoneVariant.sku,
        },
      ],
      user: customer._id,
    });
  }

  if (
    !(await Order.findOne({
      "shippingAddress.address": seedAddress.address,
      user: customer._id,
    }))
  ) {
    await Order.create({
      cartItems: [
        {
          image: runningShoes.imageCover.url,
          price: shoeVariant.price,
          product: runningShoes._id,
          quantity: 1,
          subtotal: shoeVariant.price,
          title: runningShoes.title,
          variant: { attributes: shoeVariant.attributes, sku: shoeVariant.sku },
          variantSku: shoeVariant.sku,
        },
      ],
      deliveredAt: new Date("2026-01-18T10:00:00.000Z"),
      isDelivered: true,
      isPaid: true,
      paidAt: new Date("2026-01-15T10:00:00.000Z"),
      paymentMethodType: "card",
      shippingAddress: seedAddress,
      shippingPrice: 0,
      subtotal: shoeVariant.price,
      taxPrice: 0,
      totalOrderPrice: shoeVariant.price,
      user: customer._id,
    });
  }

  await Promise.all(
    [
      {
        product: iphone,
        rating: 5,
        review: "Excellent display, camera, and battery life.",
        user: customer,
      },
      {
        product: headphones,
        rating: 4,
        review: "Comfortable with effective noise cancellation.",
        user: manager,
      },
      {
        product: runningShoes,
        rating: 5,
        review: "Comfortable from the first run and very light on foot.",
        user: admin,
      },
    ].map(async ({ product, rating, review, user }) => {
      const existingReview = await Review.findOne({
        product: product._id,
        user: user._id,
      });
      if (!existingReview)
        await Review.create({
          product: product._id,
          rating,
          review,
          user: user._id,
        });
    }),
  );
};

const runSeed = async (): Promise<void> => {
  await dbConnection();
  try {
    await seedDatabase({ reset: process.argv.includes("--reset") });
    console.log("Seed data is ready.");
  } finally {
    await mongoose.disconnect();
  }
};

if (process.argv[1]?.endsWith("seed-all.ts")) {
  void runSeed().catch((error: unknown) => {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  });
}
