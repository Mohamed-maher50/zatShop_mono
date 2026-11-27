import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  jest,
  test,
} from "@jest/globals";
import { rm } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import mongoose from "mongoose";
import nodemailer from "nodemailer";
import sharp from "sharp";
import { MongoMemoryReplSet } from "mongodb-memory-server";
import request from "supertest";
import toobusy from "toobusy-js";

import Brand from "../models/brandModel.js";
import Cart from "../models/cartModel.js";
import Category from "../models/categoryModel.js";
import Coupon from "../models/couponModel.js";
import { ContactModel } from "../models/ContactModel.js";
import { CityModel } from "../models/CitiesModel.js";
import { GovernmentModel } from "../models/governmentModel.js";
import Order from "../models/orderModel.js";
import Product from "../models/productModel.js";
import SubCategory from "../models/subCategoryModel.js";
import User from "../models/userModel.js";

process.env.GOOGLE_CLIENT_ID = "test-client-id";
process.env.JWT_EXPIRES_IN = "1h";
process.env.JWT_SECRET = "test-jwt-secret";
process.env.NODE_ENV = "test";
process.env.PORT = "0";
process.env.STRIPE_SECRET_KEY = "sk_test_1234567890";
process.env.STRIPE_SUCCESS_URL = "http://localhost:3000";
process.env.STRIPE_WEBHOOK_SECRET = "whsec_test_1234567890";

const savedAddress = {
  address: "1 Test Street",
  city: "507f1f77bcf86cd799439011",
  fullName: "Test Customer",
  governorate: "507f1f77bcf86cd799439012",
  phone: "01000000000",
};

const image = {
  url: "https://res.cloudinary.com/demo/image/upload/sample.jpg",
};
const pngImage = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAACXBIWXMAAAPoAAAD6AG1e1JrAAAADUlEQVQImWNgYGD4DwABBAEAfbLI3wAAAABJRU5ErkJggg==",
  "base64",
);
const uploadsDirectory = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  "uploads",
  "brands",
);

let app;
let mongoServer;

const authorizationHeader = (token) => ({
  Authorization: "Bearer " + token,
});

const clearDatabase = async () => {
  await Promise.all(
    Object.values(mongoose.connection.collections).map((collection) =>
      collection.deleteMany({}),
    ),
  );
};

const createProduct = async () => {
  const category = await Category.create({
    image: image.url,
    name: "Test Category",
    slug: "test-category",
  });

  const product = await Product.create({
    category: category._id,
    description: "A product used by the API integration suite.",
    imageCover: image,
    images: [image],
    price: 125,
    slug: "test-product",
    stock: 5,
    title: "Test Product",
  });

  return { category, product };
};

const createUserAndToken = async (role = "user") => {
  const uniqueId = new mongoose.Types.ObjectId().toString();
  const password = "Password123";
  const user = await User.create({
    email: role + "-" + uniqueId + "@example.com",
    name: role + " account",
    password,
    role,
    slug: role + "-" + uniqueId,
  });
  const loginResponse = await request(app)
    .post("/api/v1/auth/login")
    .send({ email: user.email, password })
    .expect(200);

  return { token: loginResponse.body.token, user };
};

const createCashCheckout = async () => {
  const { product } = await createProduct();
  const { token, user } = await createUserAndToken();
  const government = await GovernmentModel.create({
    name: "Checkout Government",
    shappingPrice: 35,
  });
  const city = await CityModel.create({
    government_id: government._id,
    name: "Checkout City",
  });
  const cart = await Cart.create({
    items: [
      {
        price: product.price,
        product: product._id,
        quantity: 1,
        title: product.title,
      },
    ],
    user: user._id,
  });
  const shippingAddress = {
    address: "12 Checkout Street",
    city: city.id,
    fullName: "Checkout Customer",
    governorate: government.id,
    phone: "01000000000",
  };
  const checkout = () =>
    request(app)
      .post("/api/v1/orders/" + cart.id)
      .set(authorizationHeader(token))
      .send({ shippingAddress });

  return { cart, checkout, product };
};

beforeAll(async () => {
  mongoServer = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
  process.env.DB_URI = mongoServer.getUri();
  const databaseModule = await import("../config/database.ts");
  ({ app } = await import("../app.ts"));
  await databaseModule.dbConnection();
});

beforeEach(clearDatabase);
afterEach(() => jest.restoreAllMocks());

afterAll(async () => {
  toobusy.shutdown();
  await mongoose.disconnect();
  if (mongoServer) await mongoServer.stop();
});

describe("application boundaries", () => {
  test("serves the root health response and the documented 404 envelope", async () => {
    const rootResponse = await request(app).get("/api/v1").expect(200);
    const missingRouteResponse = await request(app)
      .get("/api/v1/does-not-exist")
      .expect(400);

    expect(rootResponse.body.message).toMatch(/^الخادم يعمل على المنفذ: /);
    expect(missingRouteResponse.body).toMatchObject({
      message: "تعذر العثور على المسار: /api/v1/does-not-exist",
      status: "fail",
    });
  });

  test("localizes shared responses from the Accept-Language header", async () => {
    const response = await request(app)
      .get("/api/v1/does-not-exist")
      .set("Accept-Language", "ar-EG,ar;q=0.9,en;q=0.8")
      .expect(400);

    expect(response.headers["content-language"]).toBe("ar-EG");
    expect(response.body).toMatchObject({
      message: "تعذر العثور على المسار: /api/v1/does-not-exist",
      status: "fail",
    });
  });
});

describe("authentication", () => {
  test("rejects an invalid signup request with the shared validation envelope", async () => {
    const response = await request(app)
      .post("/api/v1/auth/signup")
      .send({})
      .expect(400);

    expect(response.body.errors).toEqual(expect.any(Object));
    expect(Object.keys(response.body.errors).length).toBeGreaterThan(0);
  });

  test("requires email activation between signup and password login", async () => {
    process.env.EMAIL_HOST = "smtp.example.test";
    process.env.EMAIL_PORT = "465";
    process.env.EMAIL_USERNAME = "sender@example.test";
    process.env.EMAIL_PASSWORD = "test-only";
    const sendMail = jest.fn().mockResolvedValue({});
    jest.spyOn(nodemailer, "createTransport").mockReturnValue({ sendMail });
    const email = "new-user@example.com";
    const signupResponse = await request(app)
      .post("/api/v1/auth/signup")
      .send({
        email,
        name: "New User",
        password: "Password123!",
        passwordConfirm: "Password123!",
      })
      .expect(201);
    expect(signupResponse.body).toMatchObject({
      verificationRequired: true,
      emailSent: true,
    });
    expect(signupResponse.body.token).toBeUndefined();
    await request(app)
      .post("/api/v1/auth/login")
      .send({ email, password: "Password123!" })
      .expect(403);
    const verificationCode =
      sendMail.mock.calls[0][0].text.match(/\b\d{6}\b/)[0];
    await request(app)
      .post("/api/v1/auth/activate")
      .send({ email, verificationCode, password: "Password123!" })
      .expect(200);
    const loginResponse = await request(app)
      .post("/api/v1/auth/login")
      .send({ email, password: "Password123!" })
      .expect(200);

    expect(loginResponse.body.data.email).toBe(email);
    expect(loginResponse.body.token).toEqual(expect.any(String));
  });

  test("requires authentication for changing a password by user ID", async () => {
    const user = await User.create({
      email: "password-change@example.com",
      name: "Password Change",
      password: "Password123",
      slug: "password-change",
    });

    const response = await request(app)
      .put("/api/v1/users/change-password/" + user.id)
      .send({
        currentPassword: "Password123",
        password: "NewPassword123",
        passwordConfirm: "NewPassword123",
      })
      .expect(401);

    expect(response.body.data).toBeUndefined();
  });

  test("deleting an account revokes its existing JWT", async () => {
    const { token, user } = await createUserAndToken();

    await request(app)
      .delete("/api/v1/users/deleteMe")
      .set(authorizationHeader(token))
      .expect(204);

    const updatedUser = await User.findById(user.id).select("+isDeleted");
    expect(updatedUser.isDeleted).toBe(true);
    await request(app)
      .get("/api/v1/users/getMe")
      .set(authorizationHeader(token))
      .expect(401);
  });
});

describe("catalog, pagination, and multipart upload", () => {
  test("returns a category object for created, updated, and fetched products", async () => {
    const category = await Category.create({
      name: "Product Category",
      slug: "product-category",
    });
    const { token } = await createUserAndToken("admin");
    const created = await request(app)
      .post("/api/v1/products")
      .set(authorizationHeader(token))
      .send({
        category: category.id,
        description: "Product category response contract.",
        imageCover: image,
        images: [image],
        price: 125,
        stock: 5,
        title: "Category Contract Product",
      })
      .expect(201);

    const updated = await request(app)
      .put("/api/v1/products/" + created.body.data._id)
      .set(authorizationHeader(token))
      .send({ price: 120 })
      .expect(200);
    const detail = await request(app)
      .get("/api/v1/products/" + created.body.data._id)
      .expect(200);
    const list = await request(app).get("/api/v1/products").expect(200);

    for (const product of [
      created.body.data,
      updated.body.data,
      detail.body.data,
      list.body.data[0],
    ]) {
      expect(product.category).toMatchObject({
        _id: category.id,
        name: "Product Category",
      });
    }
  });

  test("filters products by one or more category slugs", async () => {
    const { product } = await createProduct();
    const secondCategory = await Category.create({
      name: "Second Category",
      slug: "second-category",
    });
    const secondProduct = await Product.create({
      category: secondCategory._id,
      description: "A second product for category filtering.",
      imageCover: image,
      images: [image],
      price: 90,
      slug: "second-product",
      stock: 5,
      title: "Second Product",
    });

    const oneCategory = await request(app)
      .get("/api/v1/products?categorySlug=test-category")
      .expect(200);
    expect(oneCategory.body.data.map((item) => item._id)).toEqual([product.id]);

    const bothCategories = await request(app)
      .get("/api/v1/products?categorySlug=test-category,second-category")
      .expect(200);
    expect(bothCategories.body.data.map((item) => item._id)).toEqual(
      expect.arrayContaining([product.id, secondProduct.id]),
    );
    expect(bothCategories.body.results).toBe(2);

    const unknownCategory = await request(app)
      .get("/api/v1/products?categorySlug=unknown")
      .expect(200);
    expect(unknownCategory.body.data).toEqual([]);
  });

  test("filters paginated products by subcategory slug and price range", async () => {
    const { category, product } = await createProduct();
    const subcategory = await SubCategory.create({
      category: category._id,
      name: "Kitchen Tools",
      slug: "kitchen-tools",
    });
    await Product.updateOne(
      { _id: product._id },
      { $set: { subcategory: [subcategory._id] } },
    );
    await Product.create({
      category: category._id,
      description: "Another kitchen product.",
      imageCover: image,
      images: [image],
      price: 250,
      slug: "expensive-kitchen-product",
      stock: 2,
      subcategory: [subcategory._id],
      title: "Expensive Kitchen Product",
    });
    await Product.create({
      category: category._id,
      description: "A cheap kitchen product.",
      imageCover: image,
      images: [image],
      price: 50,
      slug: "cheap-kitchen-product",
      stock: 2,
      subcategory: [subcategory._id],
      title: "Cheap Kitchen Product",
    });
    await Product.create({
      category: category._id,
      description: "A product outside the chosen subcategory.",
      imageCover: image,
      images: [image],
      price: 150,
      slug: "other-subcategory-product",
      stock: 2,
      title: "Other Subcategory Product",
    });

    const response = await request(app)
      .get("/api/v1/products")
      .query({
        categorySlug: "test-category",
        subcategorySlug: "kitchen-tools",
        "price[gte]": 100,
        "price[lte]": 200,
        page: 1,
        limit: 12,
      })
      .expect(200);

    expect(response.body.results).toBe(1);
    expect(response.body.data.map((item) => item.slug)).toEqual([
      "test-product",
    ]);
  });

  test("enforces category authorization, then creates, lists, updates, and deletes categories", async () => {
    const { token } = await createUserAndToken("admin");
    const categoryBody = {
      image: "https://res.cloudinary.com/demo/image/upload/category.jpg",
      name: "Electronics",
    };

    await request(app)
      .post("/api/v1/categories")
      .send(categoryBody)
      .expect(401);

    const createResponse = await request(app)
      .post("/api/v1/categories")
      .set(authorizationHeader(token))
      .send(categoryBody)
      .expect(201);
    const listResponse = await request(app)
      .get("/api/v1/categories")
      .query({ keyword: "Electronics", limit: 1 })
      .expect(200);
    const updateResponse = await request(app)
      .put("/api/v1/categories/" + createResponse.body.data._id)
      .set(authorizationHeader(token))
      .send({ name: "Consumer Electronics" })
      .expect(200);

    await request(app)
      .delete("/api/v1/categories/" + createResponse.body.data._id)
      .set(authorizationHeader(token))
      .expect(204);

    expect(createResponse.body.data).toMatchObject({
      name: "Electronics",
      slug: "electronics",
    });
    expect(listResponse.body).toEqual(
      expect.objectContaining({
        data: expect.any(Array),
        paginationResult: expect.any(Object),
        results: expect.any(Number),
      }),
    );
    expect(listResponse.body.data[0]).toMatchObject({ name: "Electronics" });
    expect(updateResponse.body.data).toMatchObject({
      name: "Consumer Electronics",
      slug: "consumer-electronics",
    });
  });

  test("preserves the public bulk-delete routes", async () => {
    await Category.create({
      image: image.url,
      name: "Bulk Category",
      slug: "bulk-category",
    });
    await Brand.create({
      image: image.url,
      name: "Bulk Brand",
      slug: "bulk-brand",
    });

    await request(app).delete("/api/v1/categories").expect(204);
    await request(app).delete("/api/v1/brands").expect(204);

    expect(await Category.countDocuments()).toBe(0);
    expect(await Brand.countDocuments()).toBe(0);
  });

  test("accepts the existing multipart brand-update contract", async () => {
    const { token } = await createUserAndToken("admin");
    const brand = await Brand.create({
      image: image.url,
      name: "Original Brand",
      slug: "original-brand",
    });

    const response = await request(app)
      .put("/api/v1/brands/" + brand.id)
      .set(authorizationHeader(token))
      .attach("image", pngImage, {
        contentType: "image/png",
        filename: "brand.png",
      })
      .expect(200);

    expect(response.body.data.image).toMatch(/^brand-/);
    await rm(path.join(uploadsDirectory, response.body.data.image), {
      force: true,
    });
  });

  test("uploads and optimizes product cover and gallery images", async () => {
    const { token } = await createUserAndToken("admin");
    const originalFetch = global.fetch;
    const transparent = await sharp({
      create: {
        width: 1,
        height: 1,
        channels: 4,
        background: { r: 0, g: 0, b: 0, alpha: 0 },
      },
    })
      .png()
      .toBuffer();
    process.env.IMAGE_KIT_PRIVATE_KEY = "test-private-key";
    process.env.IMAGE_KIT_ENDPOINT = "https://ik.imagekit.io/test";
    let uploaded = 0;
    global.fetch = jest.fn(async (url, options) => {
      if (String(url).startsWith("data:")) return originalFetch(url, options);
      if (String(url).includes("tr=e-bgremove"))
        return new Response(transparent, {
          headers: { "content-type": "image/png" },
        });
      if (options?.method === "DELETE")
        return new Response(null, { status: 204 });
      uploaded += 1;
      const file = options.body.get("file");
      return Response.json({
        fileId: `image-${uploaded}`,
        url: `https://ik.imagekit.io/test/products/${file.name}`,
      });
    });

    try {
      const response = await request(app)
        .post("/api/v1/products/images")
        .set(authorizationHeader(token))
        .attach("imageCover", pngImage, {
          contentType: "image/png",
          filename: "cover.png",
        })
        .attach("images", pngImage, {
          contentType: "image/png",
          filename: "gallery.png",
        })
        .expect(201);

      expect(response.body.data).toMatchObject({
        imageCover: {
          id: expect.stringMatching(/^image-/),
          url: expect.stringMatching(/\/products\/product-.*-cover\.webp$/),
        },
        images: [
          {
            id: expect.stringMatching(/^image-/),
            url: expect.stringMatching(/\/products\/product-.*-1\.webp$/),
          },
        ],
      });
    } finally {
      global.fetch = originalFetch;
    }
  });
});

describe("reviews, carts, coupons, and orders", () => {
  test("rejects an address with invalid request data", async () => {
    const { token } = await createUserAndToken("user");

    await request(app)
      .post("/api/v1/addresses")
      .set(authorizationHeader(token))
      .send({ address: "Short" })
      .expect(400);
  });

  test("updates the requested address without appending a duplicate", async () => {
    const { token } = await createUserAndToken("user");
    const secondAddress = {
      ...savedAddress,
      address: "2 Work Street",
      fullName: "Work Customer",
    };

    const firstResponse = await request(app)
      .post("/api/v1/addresses")
      .set(authorizationHeader(token))
      .send(savedAddress)
      .expect(200);
    await request(app)
      .post("/api/v1/addresses")
      .set(authorizationHeader(token))
      .send(secondAddress)
      .expect(200);

    const addressId = firstResponse.body.data[0]._id;
    await request(app)
      .put("/api/v1/addresses/" + addressId)
      .set(authorizationHeader(token))
      .send({ apartment: "Floor 4", isDefault: true })
      .expect(200);

    const response = await request(app)
      .get("/api/v1/addresses")
      .set(authorizationHeader(token))
      .expect(200);

    expect(response.body.data).toHaveLength(2);
    expect(response.body.data).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          _id: addressId,
          apartment: "Floor 4",
          isDefault: true,
        }),
        expect.objectContaining({
          address: secondAddress.address,
          isDefault: false,
        }),
      ]),
    );
  });

  test("creates a nested review for the authenticated user", async () => {
    const { product } = await createProduct();
    const { token } = await createUserAndToken();

    const response = await request(app)
      .post("/api/v1/products/" + product.id + "/reviews")
      .set(authorizationHeader(token))
      .send({ rating: 5, review: "Excellent product" })
      .expect(201);

    expect(response.body.data).toMatchObject({
      product: product.id,
      rating: 5,
      review: "Excellent product",
    });
  });

  test("adds a product to a cart and applies an active coupon", async () => {
    const { product } = await createProduct();
    const { token } = await createUserAndToken();
    const addResponse = await request(app)
      .post("/api/v1/cart")
      .set(authorizationHeader(token))
      .send({ productId: product.id, quantity: 2 })
      .expect(200);

    await Coupon.create({
      discount: 10,
      expire: new Date(Date.now() + 60 * 60 * 1000),
      name: "TENOFF",
    });

    const couponResponse = await request(app)
      .put("/api/v1/cart/applyCoupon")
      .set(authorizationHeader(token))
      .send({ couponName: "TENOFF" })
      .expect(200);

    expect(addResponse.body).toMatchObject({
      numOfCartItems: 1,
      status: "success",
    });
    expect(couponResponse.body).toMatchObject({
      coupon: "TENOFF",
      status: "success",
    });
  });

  test("allows an authenticated user to create a cash order and update its payment states", async () => {
    const { product } = await createProduct();
    const { token, user } = await createUserAndToken();
    const government = await GovernmentModel.create({
      name: "Order Government",
      shappingPrice: 35,
    });
    const city = await CityModel.create({
      government_id: government._id,
      name: "Order City",
    });
    const shippingAddress = {
      address: "1 Test Street",
      city: city.id,
      fullName: "Test Customer",
      governorate: government.id,
      isDefault: true,
      phone: "01000000000",
    };
    const cart = await Cart.create({
      items: [
        {
          image: product.imageCover.url,
          price: product.price,
          product: product._id,
          quantity: 1,
          title: product.title,
        },
      ],
      user: user._id,
    });

    const orderResponse = await request(app)
      .post("/api/v1/orders/" + cart.id)
      .set(authorizationHeader(token))
      .send({ shippingAddress })
      .expect(201);
    const payResponse = await request(app)
      .patch("/api/v1/orders/" + orderResponse.body.data._id + "/pay")
      .set(authorizationHeader(token))
      .expect(200);
    const deliverResponse = await request(app)
      .patch("/api/v1/orders/" + orderResponse.body.data._id + "/deliver")
      .set(authorizationHeader(token))
      .expect(200);

    expect(orderResponse.body.data.user).toBe(user.id);
    expect(orderResponse.body.data.shippingPrice).toBe(35);
    expect(orderResponse.body.data.totalOrderPrice).toBe(product.price + 35);
    expect(await Cart.findById(cart._id)).toBeNull();
    expect(orderResponse.body.data.shippingAddress).toMatchObject({
      address: shippingAddress.address,
      city: { name: "Order City" },
      fullName: shippingAddress.fullName,
      governorate: { name: "Order Government" },
      isDefault: true,
      phone: shippingAddress.phone,
    });
    expect(payResponse.body.data.isPaid).toBe(true);
    expect(deliverResponse.body.data.isDelivered).toBe(true);
  });

  test("keeps checkout-session as a POST route", async () => {
    const { token } = await createUserAndToken();
    const missingCartId = new mongoose.Types.ObjectId().toString();
    const shippingAddress = {
      address: "1 Test Street",
      city: new mongoose.Types.ObjectId().toString(),
      fullName: "Test Customer",
      governorate: new mongoose.Types.ObjectId().toString(),
      phone: "01000000000",
    };

    await request(app)
      .post("/api/v1/orders/checkout-session/" + missingCartId)
      .set(authorizationHeader(token))
      .send({ shippingAddress })
      .expect(404);
  });

  test("rolls back earlier stock reservations when a later product is unavailable", async () => {
    const { cart, checkout, product } = await createCashCheckout();
    const unavailableProductId = new mongoose.Types.ObjectId();
    cart.items.push({
      price: 20,
      product: unavailableProductId,
      quantity: 1,
      title: "Unavailable Product",
    });
    await cart.save();

    await checkout().expect(409);

    const storedProduct = await Product.collection.findOne({
      _id: product._id,
    });
    expect(storedProduct.stock).toBe(product.stock);
    expect(storedProduct.sold).toBe(0);
    expect(await Order.countDocuments()).toBe(0);
    expect(await Cart.findById(cart._id)).not.toBeNull();
  });

  test("creates only one order when the same cart is checked out concurrently", async () => {
    const { cart, checkout, product } = await createCashCheckout();
    const responses = await Promise.all([checkout(), checkout()]);

    expect(responses.map((response) => response.status).sort()).toEqual([
      201, 404,
    ]);
    expect(await Order.countDocuments()).toBe(1);
    expect(await Cart.findById(cart._id)).toBeNull();
    const storedProduct = await Product.collection.findOne({
      _id: product._id,
    });
    expect(storedProduct.stock).toBe(product.stock - 1);
    expect(storedProduct.sold).toBe(1);
  });

  test("preserves authenticated wishlist and address access for manager accounts", async () => {
    const { product } = await createProduct();
    const { token } = await createUserAndToken("manager");

    const wishlistResponse = await request(app)
      .post("/api/v1/wishlist")
      .set(authorizationHeader(token))
      .send({ productId: product.id })
      .expect(200);
    const addressResponse = await request(app)
      .post("/api/v1/addresses")
      .set(authorizationHeader(token))
      .send(savedAddress)
      .expect(200);

    expect(wishlistResponse.body.data).toHaveLength(1);
    expect(addressResponse.body.data).toHaveLength(1);
  });
});

describe("coupon edge cases", () => {
  const futureExpiry = () => new Date(Date.now() + 60 * 60 * 1000);

  const prepareCart = async (discount = 10) => {
    const { product } = await createProduct();
    const { token } = await createUserAndToken();
    const response = await request(app)
      .post("/api/v1/cart")
      .set(authorizationHeader(token))
      .send({ productId: product.id, quantity: 2 })
      .expect(200);
    const coupon = await Coupon.create({
      discount,
      expire: futureExpiry(),
      name: "EDGECASE",
    });
    return { cartId: response.body.data._id, coupon, product, token };
  };

  const applyCoupon = (token, couponName = "EDGECASE") =>
    request(app)
      .put("/api/v1/cart/applyCoupon")
      .set(authorizationHeader(token))
      .send({ couponName });

  test("calculates and persists the discount and recalculates after quantity changes", async () => {
    const { product, token } = await prepareCart();
    const applied = await applyCoupon(token).expect(200);
    expect(applied.body.data).toMatchObject({
      subtotal: 250,
      totalPriceAfterDiscount: 225,
    });
    const updated = await request(app)
      .put("/api/v1/cart/" + product.id)
      .set(authorizationHeader(token))
      .send({ quantity: 3 })
      .expect(200);
    expect(updated.body.data.totalPriceAfterDiscount).toBe(337.5);
    const saved = await request(app)
      .get("/api/v1/cart")
      .set(authorizationHeader(token))
      .expect(200);
    expect(saved.body.data.totalPriceAfterDiscount).toBe(337.5);
  });

  test.each(["expired", "inactive", "missing"])(
    "rejects a %s coupon without changing the cart",
    async (state) => {
      const { coupon, token } = await prepareCart();
      if (state === "expired") coupon.expire = new Date(Date.now() - 1000);
      if (state === "inactive") coupon.active = false;
      await coupon.save();
      await applyCoupon(
        token,
        state === "missing" ? "UNKNOWN" : coupon.name,
      ).expect(404);
      const saved = await request(app)
        .get("/api/v1/cart")
        .set(authorizationHeader(token))
        .expect(200);
      expect(saved.body.data.totalPriceAfterDiscount).toBe(250);
      expect(saved.body.data.coupon).toBeUndefined();
    },
  );

  test("does not stack a coupon when it is applied twice", async () => {
    const { token } = await prepareCart();
    await applyCoupon(token).expect(200);
    const response = await applyCoupon(token).expect(200);
    expect(response.body.data.totalPriceAfterDiscount).toBe(225);
  });

  test("honors a 100 percent coupon when creating a cash order", async () => {
    const { cartId, token } = await prepareCart(100);
    const applied = await applyCoupon(token).expect(200);
    expect(applied.body.data.totalPriceAfterDiscount).toBe(0);
    const response = await request(app)
      .post("/api/v1/orders/" + cartId)
      .set(authorizationHeader(token))
      .send({ shippingAddress: address })
      .expect(201);
    expect(response.body.data.totalOrderPrice).toBe(0);
  });

  test.each(["expired", "inactive", "deleted"])(
    "does not honor a coupon that becomes %s before checkout",
    async (state) => {
      const { cartId, coupon, token } = await prepareCart();
      await applyCoupon(token).expect(200);
      if (state === "deleted") await Coupon.findByIdAndDelete(coupon.id);
      else {
        if (state === "expired") coupon.expire = new Date(Date.now() - 1000);
        else coupon.active = false;
        await coupon.save();
      }
      const response = await request(app)
        .post("/api/v1/orders/" + cartId)
        .set(authorizationHeader(token))
        .send({ shippingAddress: address });
      // Checkout may reject the stale coupon or remove its discount.
      if (response.status === 201) {
        expect(response.body.data.totalOrderPrice).toBe(250);
      } else {
        expect([400, 404, 409, 422]).toContain(response.status);
        expect(await Cart.findById(cartId)).not.toBeNull();
      }
    },
  );

  test.each([0, -1, 101])(
    "rejects a coupon discount of %s",
    async (discount) => {
      const { token } = await createUserAndToken("admin");
      await request(app)
        .post("/api/v1/coupons")
        .set(authorizationHeader(token))
        .send({
          name: "INVALID",
          discount,
          expire: futureExpiry().toISOString(),
        })
        .expect(400);
    },
  );

  test("supports the staff coupon create, read, update, and delete lifecycle", async () => {
    const { token } = await createUserAndToken("admin");
    const created = await request(app)
      .post("/api/v1/coupons")
      .set(authorizationHeader(token))
      .send({
        name: "STAFFCODE",
        discount: 15,
        expire: futureExpiry().toISOString(),
      })
      .expect(201);
    const url = "/api/v1/coupons/" + created.body.data._id;
    const read = await request(app)
      .get(url)
      .set(authorizationHeader(token))
      .expect(200);
    expect(read.body.data).toMatchObject({
      name: "STAFFCODE",
      discount: 15,
      active: true,
    });
    const updated = await request(app)
      .put(url)
      .set(authorizationHeader(token))
      .send({ discount: 20, active: false })
      .expect(200);
    expect(updated.body.data).toMatchObject({ discount: 20, active: false });
    await request(app).delete(url).set(authorizationHeader(token)).expect(204);
    await request(app).get(url).set(authorizationHeader(token)).expect(404);
  });

  test("blocks customers from creating coupons and requires authentication to apply them", async () => {
    const { token } = await createUserAndToken();
    await request(app)
      .post("/api/v1/coupons")
      .set(authorizationHeader(token))
      .send({
        name: "CUSTOMER",
        discount: 10,
        expire: futureExpiry().toISOString(),
      })
      .expect(403);
    await applyCoupon("").expect(401);
  });
});

describe("contacts", () => {
  test("lists public contact subjects from the submission schema", async () => {
    const response = await request(app)
      .get("/api/v1/contacts/subjects")
      .expect(200);
    expect(response.body.data).toEqual([
      "product",
      "order",
      "feedback",
      "partnership",
      "other",
    ]);
  });

  test("accepts public messages and restricts contact management to staff", async () => {
    const contactBody = {
      email: "customer@example.com",
      message: "I need help with my recent order.",
      name: "Customer Name",
      subject: "order",
    };

    const createResponse = await request(app)
      .post("/api/v1/contacts")
      .send(contactBody)
      .expect(201);

    await request(app).get("/api/v1/contacts").expect(401);

    const { token } = await createUserAndToken("admin");
    const listResponse = await request(app)
      .get("/api/v1/contacts")
      .set(authorizationHeader(token))
      .expect(200);
    const updateResponse = await request(app)
      .patch(
        "/api/v1/contacts/" + createResponse.body.data._id + "/toggle-status",
      )
      .set(authorizationHeader(token))
      .send({ status: "closed" })
      .expect(200);

    await request(app)
      .delete("/api/v1/contacts/" + createResponse.body.data._id)
      .set(authorizationHeader(token))
      .expect(204);

    expect(createResponse.body.data).toMatchObject(contactBody);
    expect(listResponse.body.data).toHaveLength(1);
    expect(updateResponse.body.data.status).toBe("closed");
    expect(
      await ContactModel.findById(createResponse.body.data._id).select(
        "+isDeleted",
      ),
    ).toMatchObject({ isDeleted: true });
  });
});

describe("government and city references", () => {
  test("location lists return every match without pagination metadata", async () => {
    const [giza, cairo] = await GovernmentModel.create([
      { code: "GZ", name: "Giza", shappingPrice: 50 },
      { code: "CA", name: "Cairo", shappingPrice: 40 },
    ]);
    await CityModel.create([
      { government_id: giza.id, name: "Giza City" },
      { government_id: giza.id, name: "Dokki" },
      { government_id: cairo.id, name: "Cairo City" },
    ]);

    const governments = await request(app)
      .get("/api/v1/governments")
      .query({ limit: 1, page: 2 })
      .expect(200);
    const cities = await request(app)
      .get("/api/v1/cities")
      .query({ limit: 1, page: 2 })
      .expect(200);
    const gizaCities = await request(app)
      .get(`/api/v1/governments/${giza.id}/cities`)
      .query({ limit: 1, page: 2 })
      .expect(200);

    expect(governments.body.data).toHaveLength(2);
    expect(cities.body.data).toHaveLength(3);
    expect(gizaCities.body.data).toHaveLength(2);
    expect(governments.body.paginationResult).toBeUndefined();
    expect(cities.body.paginationResult).toBeUndefined();
    expect(gizaCities.body.paginationResult).toBeUndefined();
  });

  test("requires a city to reference an existing government", async () => {
    const { token } = await createUserAndToken("admin");
    const missingGovernmentId = new mongoose.Types.ObjectId().toString();

    const missingGovernmentResponse = await request(app)
      .post("/api/v1/cities")
      .set(authorizationHeader(token))
      .send({ government_id: missingGovernmentId, name: "Giza" })
      .expect(400);

    expect(missingGovernmentResponse.body.errors).toMatchObject({
      "body.government_id": ["المحافظة المحددة غير موجودة."],
    });

    const government = await GovernmentModel.create({
      code: "GZ",
      name: "Giza",
    });
    const createResponse = await request(app)
      .post("/api/v1/cities")
      .set(authorizationHeader(token))
      .send({ government_id: government.id, name: "Giza City" })
      .expect(201);
    const replacementGovernment = await GovernmentModel.create({
      code: "C",
      name: "Cairo",
    });

    const invalidUpdateResponse = await request(app)
      .put("/api/v1/cities/" + createResponse.body.data._id)
      .set(authorizationHeader(token))
      .send({ government_id: missingGovernmentId })
      .expect(400);

    expect(invalidUpdateResponse.body.errors).toMatchObject({
      "body.government_id": ["المحافظة المحددة غير موجودة."],
    });

    const updateResponse = await request(app)
      .put("/api/v1/cities/" + createResponse.body.data._id)
      .set(authorizationHeader(token))
      .send({ government_id: replacementGovernment.id })
      .expect(200);

    expect(updateResponse.body.data.government_id._id).toBe(
      replacementGovernment.id,
    );
    expect(await CityModel.countDocuments()).toBe(1);
  });
});

describe("Stripe webhook boundary", () => {
  test("rejects a webhook with an invalid signature before creating an order", async () => {
    const response = await request(app)
      .post("/webhook-checkout")
      .set("stripe-signature", "invalid-signature")
      .send({ type: "checkout.session.completed" })
      .expect(400);

    expect(response.text).toMatch(/^Webhook error:/);
    expect(await Order.countDocuments()).toBe(0);
  });
});
