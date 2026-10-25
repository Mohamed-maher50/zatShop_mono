import { fileURLToPath } from "node:url";

import mongoose from "mongoose";

import { getRequiredEnv } from "../config/env.js";
import { CityModel } from "../models/CitiesModel.js";
import { ContactModel } from "../models/ContactModel.js";
import Brand from "../models/brandModel.js";
import Cart from "../models/cartModel.js";
import categoryCollection from "../models/categoryModel.js";
import Coupon from "../models/couponModel.js";
import { GovernmentModel } from "../models/governmentModel.js";
import Order from "../models/orderModel.js";
import PointsBalance from "../models/pointsBalanceModel.js";
import PointsTransaction from "../models/pointsTransactionModel.js";
import Product from "../models/productModel.js";
import Review from "../models/reviewModel.js";
import SubCategory from "../models/subCategoryModel.js";
import User from "../models/userModel.js";

import {
  createBrandSeed,
  createCartSeed,
  createCategorySeed,
  createCitySeed,
  createContactSeed,
  createCouponSeed,
  createGovernmentSeed,
  createOrderSeed,
  createPointsBalanceSeed,
  createPointsTransactionSeed,
  createProductSeed,
  createReviewSeed,
  createSubCategorySeed,
  createUserSeed,
} from "./index.js";

const SEED_BATCH_SIZE = 30;

interface SeedSummary {
  brands: number;
  carts: number;
  categories: number;
  cities: number;
  contacts: number;
  coupons: number;
  governments: number;
  orders: number;
  pointsBalances: number;
  pointsTransactions: number;
  products: number;
  reviews: number;
  subCategories: number;
  users: number;
}

const createCartItem = (product: {
  _id: mongoose.Types.ObjectId;
  imageCover: { url: string };
  price: number;
  priceAfterDiscount?: number;
  title: string;
}) => {
  const quantity = 1;
  const unitPrice = product.priceAfterDiscount ?? product.price;

  return {
    image: product.imageCover.url,
    price: product.price,
    priceAfterDiscount: product.priceAfterDiscount,
    product: product._id,
    quantity,
    subtotal: unitPrice * quantity,
    title: product.title,
  };
};

export const seedFakeData = async (): Promise<SeedSummary> => {
  await mongoose.connect(getRequiredEnv("DB_URI"));

  const government = await GovernmentModel.create(createGovernmentSeed());
  const city = await CityModel.create(createCitySeed(government._id));
  const category = await categoryCollection.create(createCategorySeed());
  const brand = await Brand.create(createBrandSeed());
  const subCategory = await SubCategory.create(
    createSubCategorySeed(category._id),
  );
  const brandId = brand._id;
  const categoryId = category._id;
  const subCategoryId = subCategory._id;

  if (!brandId || !categoryId || !subCategoryId) {
    throw new Error("Unable to create product seed dependencies.");
  }

  const coupon = await Coupon.create(createCouponSeed());
  const contacts = await ContactModel.create(
    Array.from({ length: SEED_BATCH_SIZE }, createContactSeed),
  );
  const products = await Product.create(
    Array.from({ length: SEED_BATCH_SIZE }, () =>
      createProductSeed({
        brandId,
        categoryId,
        subcategoryIds: [subCategoryId],
      }),
    ),
  );

  const usersWithAddresses = await Promise.all(
    products.map(async (product) => {
      const user = await User.create(
        createUserSeed({
          cityId: city._id,
          governmentId: government._id,
          wishlist: [product._id],
        }),
      );

      return {
        product,
        shippingAddress: {
          address: "12 Seed Street",
          apartment: "8B",
          city: city._id,
          fullName: user.name,
          governorate: government._id,
          isDefault: true,
          phone: user.phone ?? "01000000000",
        },
        user,
      };
    }),
  );

  const carts = await Promise.all(
    usersWithAddresses.map(({ product, user }) =>
      Cart.create(
        createCartSeed({
          coupon: {
            name: coupon.name,
            type: "percentage",
            value: coupon.discount,
          },
          items: [createCartItem(product)],
          userId: user._id,
        }),
      ),
    ),
  );
  const orders = await Promise.all(
    usersWithAddresses.map(({ product, shippingAddress, user }) =>
      Order.create(
        createOrderSeed({
          cartItems: [createCartItem(product)],
          shippingAddress,
          userId: user._id,
        }),
      ),
    ),
  );
  const reviews = await Promise.all(
    usersWithAddresses.map(({ product, user }) =>
      Review.create(
        createReviewSeed({ productId: product._id, userId: user._id }),
      ),
    ),
  );
  const pointsBalances = await Promise.all(
    usersWithAddresses.map(({ user }) =>
      PointsBalance.create(createPointsBalanceSeed(user._id)),
    ),
  );
  const pointsTransactions = await Promise.all(
    orders.map((order, index) =>
      PointsTransaction.create(
        createPointsTransactionSeed({
          orderId: order._id,
          userId: usersWithAddresses[index].user._id,
        }),
      ),
    ),
  );

  return {
    brands: 1,
    carts: carts.length,
    categories: 1,
    cities: 1,
    contacts: contacts.length,
    coupons: 1,
    governments: 1,
    orders: orders.length,
    pointsBalances: pointsBalances.length,
    pointsTransactions: pointsTransactions.length,
    products: products.length,
    reviews: reviews.length,
    subCategories: 1,
    users: usersWithAddresses.length,
  };
};

const runSeed = async (): Promise<void> => {
  try {
    const summary = await seedFakeData();
    console.log(`Faker seed data created: ${JSON.stringify(summary)}`);
  } finally {
    await mongoose.disconnect();
  }
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  void runSeed().catch((error: unknown) => {
    console.error("Faker seed failed:", error);
    process.exitCode = 1;
  });
}
