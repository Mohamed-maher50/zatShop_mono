import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  jest,
  test,
} from "@jest/globals";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { MongoMemoryReplSet } from "mongodb-memory-server";
import request from "supertest";
import toobusy from "toobusy-js";

import Cart from "../models/cartModel.js";
import { CategoryModel as Category } from "../models/categoryModel.js";
import { CityModel } from "../models/CitiesModel.js";
import { CouponModel as Coupon } from "../models/couponModel.js";
import { GovernmentModel } from "../models/governmentModel.js";
import Order from "../models/orderModel.js";
import Product from "../models/productModel.js";
import User from "../models/userModel.js";

const createStripeCoupon = jest.fn();
const createStripeSession = jest.fn();
jest.unstable_mockModule("stripe", () => ({
  default: class Stripe {
    coupons = { create: createStripeCoupon };
    checkout = { sessions: { create: createStripeSession } };
  },
}));

Object.assign(process.env, {
  GOOGLE_CLIENT_ID: "test-client-id",
  JWT_EXPIRES_IN: "1h",
  JWT_SECRET: "test-jwt-secret",
  NODE_ENV: "test",
  PORT: "0",
  STRIPE_SECRET_KEY: "sk_test_1234567890",
  STRIPE_SUCCESS_URL: "http://localhost:3000",
  STRIPE_WEBHOOK_SECRET: "whsec_test_1234567890",
});

let app;
let mongoServer;
let adminToken;
let userToken;
let user;

const payload = (overrides = {}) => ({
  name: "SAVE10",
  discount: 10,
  expire: new Date(Date.now() + 86_400_000).toISOString(),
  type: "percentage",
  ...overrides,
});
const adminRequest = (method, suffix = "") =>
  request(app)
    [method]("/api/v1/coupons" + suffix)
    .set("Authorization", "Bearer " + adminToken);
const applyCoupon = (name = "SAVE10") =>
  request(app)
    .put("/api/v1/cart/applyCoupon")
    .set("Authorization", "Bearer " + userToken)
    .send({ couponName: name });

const createCart = async ({ priceAfterDiscount, coupon } = {}) => {
  const category = await Category.create({
    name: "Test Category",
    image: "https://example.com/category.jpg",
  });
  const product = await Product.create({
    category: category._id,
    description: "Product for coupon regression tests.",
    imageCover: { url: "https://example.com/product.jpg" },
    images: [{ url: "https://example.com/product.jpg" }],
    price: 200,
    priceAfterDiscount,
    stock: 10,
    slug: "coupon-product",
    title: "Coupon Product",
  });
  const cart = await Cart.create({
    coupon,
    items: [
      {
        price: product.price,
        priceAfterDiscount,
        product: product._id,
        quantity: 2,
        title: product.title,
      },
    ],
    user: user._id,
  });
  return { cart, product };
};

const checkout = async (cart, method) => {
  const government = await GovernmentModel.create({
    name: "Test Government",
    shappingPrice: 35,
  });
  const city = await CityModel.create({
    name: "Test City",
    government_id: government._id,
  });
  return request(app)
    .post(
      "/api/v1/orders/" +
        (method === "card" ? "checkout-session/" : "") +
        cart.id,
    )
    .set("Authorization", "Bearer " + userToken)
    .send({
      shippingAddress: {
        address: "12 Test Street",
        city: city.id,
        fullName: "Coupon Customer",
        governorate: government.id,
        phone: "01000000000",
      },
    });
};

beforeAll(async () => {
  mongoServer = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
  await mongoose.connect(mongoServer.getUri());
  ({ app } = await import("../app.ts"));
  await Promise.all([User.init(), Coupon.init()]);
});

beforeEach(async () => {
  jest.clearAllMocks();
  createStripeCoupon.mockResolvedValue({ id: "coupon_test" });
  createStripeSession.mockResolvedValue({ id: "cs_test" });
  await Promise.all(
    Object.values(mongoose.connection.collections).map((collection) =>
      collection.deleteMany({}),
    ),
  );
  const admin = await User.create({
    name: "Admin",
    email: "admin@example.test",
    role: "admin",
  });
  user = await User.create({
    name: "Customer",
    email: "customer@example.test",
    role: "user",
  });
  adminToken = jwt.sign({ id: admin.id }, process.env.JWT_SECRET);
  userToken = jwt.sign({ id: user.id }, process.env.JWT_SECRET);
});

afterAll(async () => {
  toobusy.shutdown();
  await mongoose.disconnect();
  if (mongoServer) await mongoServer.stop();
});

describe("coupon management", () => {
  test.each(["fixed", "percentage"])(
    "creates, reads, updates, and deletes a %s coupon",
    async (type) => {
      const discount = type === "fixed" ? 150 : 10;
      const created = await adminRequest("post")
        .send(payload({ type, discount }))
        .expect(201);
      expect(created.body.data).toMatchObject({ type, discount, active: true });
      const id = created.body.data._id;
      await adminRequest("get", "/" + id).expect(200);
      const updated = await adminRequest("put", "/" + id)
        .send({ active: false })
        .expect(200);
      expect(updated.body.data.active).toBe(false);
      await adminRequest("delete", "/" + id).expect(204);
      await adminRequest("get", "/" + id).expect(404);
    },
  );

  test.each([
    { discount: 101 },
    { discount: 0 },
    { discount: -5 },
    { type: "invalid" },
    { expire: "invalid date" },
    { name: " " },
  ])("rejects invalid create input %j", async (overrides) => {
    await adminRequest("post").send(payload(overrides)).expect(400);
    expect(await Coupon.countDocuments()).toBe(0);
  });

  test("rejects duplicate names and empty updates", async () => {
    const coupon = await Coupon.create(payload());
    await adminRequest("post").send(payload()).expect(400);
    await adminRequest("put", "/" + coupon.id)
      .send({})
      .expect(400);
  });

  test("prevents customers from managing coupons", async () => {
    await request(app).post("/api/v1/coupons").send(payload()).expect(401);
    await request(app)
      .post("/api/v1/coupons")
      .set("Authorization", "Bearer " + userToken)
      .send(payload())
      .expect(403);
  });

  test("updates a fixed amount above 100 without resending the type", async () => {
    const coupon = await Coupon.create(
      payload({ type: "fixed", discount: 150 }),
    );
    const response = await adminRequest("put", "/" + coupon.id)
      .send({ discount: 200 })
      .expect(200);
    expect(response.body.data).toMatchObject({ type: "fixed", discount: 200 });
  });

  test("rejects an invalid type change without saving it", async () => {
    const coupon = await Coupon.create(
      payload({ type: "fixed", discount: 150 }),
    );
    await adminRequest("put", "/" + coupon.id)
      .send({ type: "percentage" })
      .expect(400);
    const stored = await Coupon.findById(coupon.id).lean();
    expect(stored).toMatchObject({ type: "fixed", discount: 150 });
  });

  test("supports a legacy percentage coupon and validates a discount-only update", async () => {
    const legacyInput = payload({ type: undefined });
    const created = await adminRequest("post").send(legacyInput).expect(201);
    expect(created.body.data.type).toBe("percentage");
    await adminRequest("put", "/" + created.body.data._id)
      .send({ discount: 101 })
      .expect(400);
    expect((await Coupon.findById(created.body.data._id)).discount).toBe(10);
  });

  test("allows a simultaneous type and discount change", async () => {
    const coupon = await Coupon.create(
      payload({ type: "fixed", discount: 150 }),
    );
    const response = await adminRequest("put", "/" + coupon.id)
      .send({ type: "percentage", discount: 50 })
      .expect(200);
    expect(response.body.data).toMatchObject({
      type: "percentage",
      discount: 50,
    });
  });

  test("prevents concurrent edits from combining into an invalid percentage discount", async () => {
    const coupon = await Coupon.create(
      payload({ type: "fixed", discount: 50 }),
    );
    const findById = Coupon.findById.bind(Coupon);
    let releaseReads;
    const bothRead = new Promise((resolve) => {
      releaseReads = resolve;
    });
    let reads = 0;
    const lookup = jest
      .spyOn(Coupon, "findById")
      .mockImplementation(async (...args) => {
        const document = await findById(...args);
        reads += 1;
        if (reads === 2) releaseReads();
        await bothRead;
        return document;
      });
    try {
      const responses = await Promise.all([
        adminRequest("put", "/" + coupon.id).send({ discount: 150 }),
        adminRequest("put", "/" + coupon.id).send({ type: "percentage" }),
      ]);
      expect(responses.map((response) => response.status).sort()).toEqual([
        200, 409,
      ]);
    } finally {
      lookup.mockRestore();
    }
    const stored = await Coupon.findById(coupon.id).lean();
    expect(stored.type === "fixed" || stored.discount <= 100).toBe(true);
  });

  test.each([
    { discount: -1 },
    { discount: 101 },
    { type: "percentage", discount: 101 },
  ])(
    "also rejects invalid model input outside the HTTP API %j",
    async (overrides) => {
      await expect(
        new Coupon(payload({ type: undefined, ...overrides })).validate(),
      ).rejects.toThrow();
    },
  );
});

describe("cart coupons and checkout", () => {
  test.each([
    ["percentage", 25, 300],
    ["fixed", 150, 250],
    ["fixed", 500, 0],
    ["percentage", 100, 0],
  ])(
    "applies %s discount %s with the correct total",
    async (type, discount, expected) => {
      const { cart } = await createCart();
      await Coupon.create(payload({ type, discount }));
      const response = await applyCoupon().expect(200);
      expect(response.body.data).toMatchObject({
        coupon: { name: "SAVE10", type, value: discount },
        subtotal: 400,
        totalPriceAfterDiscount: expected,
      });
      expect((await Cart.findById(cart.id)).totalPriceAfterDiscount).toBe(
        expected,
      );
    },
  );

  test("applies a coupon when the cart's coupon is explicitly null", async () => {
    await createCart({ coupon: null });
    await Coupon.create(payload());
    const response = await applyCoupon().expect(200);
    expect(response.body.data.totalPriceAfterDiscount).toBe(360);
  });

  test.each([{ active: false }, { expire: new Date(0) }])(
    "rejects unavailable coupons %j",
    async (overrides) => {
      await createCart();
      await Coupon.create(payload(overrides));
      await applyCoupon().expect(404);
    },
  );

  test("rejects unknown coupons and a missing cart", async () => {
    await applyCoupon().expect(404);
    await createCart();
    await applyCoupon().expect(404);
  });

  test.each(["percentage", "fixed"])(
    "recalculates a %s coupon after quantity changes",
    async (type) => {
      const { product } = await createCart();
      await Coupon.create(payload({ type, discount: 25 }));
      await applyCoupon().expect(200);
      const response = await request(app)
        .put("/api/v1/cart/" + product.id)
        .set("Authorization", "Bearer " + userToken)
        .send({ quantity: 3 })
        .expect(200);
      expect(response.body.data.totalPriceAfterDiscount).toBe(
        type === "fixed" ? 575 : 450,
      );
    },
  );

  test.each(["percentage", "fixed"])(
    "sends the correct %s coupon and sale price to Stripe",
    async (type) => {
      const { cart } = await createCart({ priceAfterDiscount: 150 });
      await Coupon.create(payload({ type, discount: 25 }));
      await applyCoupon().expect(200);
      const response = await checkout(cart, "card");
      expect(response.status).toBe(200);
      expect(createStripeCoupon).toHaveBeenCalledWith(
        expect.objectContaining(
          type === "fixed" ? { amount_off: 2500 } : { percent_off: 25 },
        ),
      );
      expect(createStripeSession).toHaveBeenCalledWith(
        expect.objectContaining({
          line_items: [
            expect.objectContaining({
              price_data: expect.objectContaining({ unit_amount: 15000 }),
              quantity: 2,
            }),
          ],
        }),
      );
    },
  );

  test.each(["cash", "card"])(
    "rejects an expired applied coupon at %s checkout",
    async (method) => {
      const { cart, product } = await createCart();
      const coupon = await Coupon.create(payload());
      await applyCoupon().expect(200);
      await Coupon.updateOne({ _id: coupon.id }, { expire: new Date(0) });
      const response = await checkout(cart, method);
      expect(response.status).toBe(409);
      expect(await Order.countDocuments()).toBe(0);
      expect((await Product.findById(product.id)).stock).toBe(10);
      expect(createStripeSession).not.toHaveBeenCalled();
    },
  );

  test.each([
    ["cash", { active: false }],
    ["card", { active: false }],
    ["cash", { discount: 50 }],
    ["card", { discount: 50 }],
    ["cash", { type: "fixed" }],
    ["card", { type: "fixed" }],
    ["cash", null],
    ["card", null],
  ])(
    "rejects %s checkout when the applied coupon changes to %j",
    async (method, changes) => {
      const { cart } = await createCart();
      const coupon = await Coupon.create(payload());
      await applyCoupon().expect(200);
      if (changes) await Coupon.updateOne({ _id: coupon.id }, changes);
      else await Coupon.deleteOne({ _id: coupon.id });
      const response = await checkout(cart, method);
      expect(response.status).toBe(409);
      expect(await Order.countDocuments()).toBe(0);
      expect(createStripeCoupon).not.toHaveBeenCalled();
    },
  );

  test.each([
    ["fixed", 150, 285],
    ["percentage", 25, 335],
    ["percentage", 100, 35],
  ])(
    "uses the %s discount %s when creating a cash order",
    async (type, discount, total) => {
      const { cart } = await createCart();
      await Coupon.create(payload({ type, discount }));
      await applyCoupon().expect(200);
      const response = await checkout(cart, "cash");
      expect(response.status).toBe(201);
      expect(response.body.data.totalOrderPrice).toBe(total);
    },
  );
});
