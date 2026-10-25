import { beforeEach, describe, expect, jest, test } from "@jest/globals";
import mongoose from "mongoose";

import Cart from "../models/cartModel.js";
import { CityModel } from "../models/CitiesModel.js";
import { GovernmentModel } from "../models/governmentModel.js";
import Order from "../models/orderModel.js";
import Product from "../models/productModel.js";

process.env.STRIPE_SECRET_KEY = "sk_test_1234567890";
const { createCashOrder } = await import("../controllers/orderService.js");

const session = {};
let userId;
let cart;
let address;
let government;

const sessionQuery = (value) => ({
  session: jest.fn().mockResolvedValue(value),
});

beforeEach(() => {
  jest.restoreAllMocks();
  userId = new mongoose.Types.ObjectId();
  government = { _id: new mongoose.Types.ObjectId(), shappingPrice: 35.5 };
  address = {
    address: "12 Seed Street",
    city: new mongoose.Types.ObjectId().toString(),
    fullName: "Test Customer",
    governorate: government._id.toString(),
    phone: "01000000000",
  };
  cart = {
    _id: new mongoose.Types.ObjectId(),
    items: [
      {
        price: 100,
        product: new mongoose.Types.ObjectId(),
        quantity: 2,
        subtotal: 200,
        title: "Test Product",
      },
    ],
    subtotal: 200,
    totalPriceAfterDiscount: 180,
  };

  jest
    .spyOn(mongoose.connection, "transaction")
    .mockImplementation(async (callback) => callback(session));
  jest.spyOn(Cart, "findOne").mockReturnValue(sessionQuery(cart));
  jest
    .spyOn(GovernmentModel, "findById")
    .mockReturnValue(sessionQuery(government));
  jest.spyOn(CityModel, "findOne").mockReturnValue(sessionQuery({}));
  jest.spyOn(Product, "updateOne").mockResolvedValue({ modifiedCount: 1 });
  jest.spyOn(Order.prototype, "save").mockImplementation(async function () {
    return this;
  });
  jest.spyOn(Order.prototype, "populate").mockImplementation(async function () {
    return this;
  });
  jest.spyOn(Cart, "deleteOne").mockResolvedValue({ deletedCount: 1 });
});

describe("cash order controller", () => {
  const placeOrder = async () => {
    const response = { json: jest.fn(), status: jest.fn() };
    response.status.mockReturnValue(response);
    const next = jest.fn();

    await createCashOrder(
      {
        body: { shippingAddress: address },
        params: { cartId: cart._id.toString() },
        t: (key) => key,
        user: { _id: userId },
      },
      response,
      next,
    );

    if (next.mock.calls.length > 0) throw next.mock.calls[0][0];

    expect(response.status).toHaveBeenCalledWith(201);
    expect(response.json).toHaveBeenCalledWith({
      data: expect.any(Order),
      status: "success",
    });
    return response.json.mock.calls[0][0].data;
  };

  test("uses the owner's cart, governorate shipping fee, and one transaction for all writes", async () => {
    const order = await placeOrder();

    expect(Cart.findOne).toHaveBeenCalledWith({
      _id: cart._id.toString(),
      user: userId,
    });
    expect(CityModel.findOne).toHaveBeenCalledWith({
      _id: address.city,
      government_id: government._id,
    });
    expect(order).toMatchObject({
      paymentMethodType: "cash",
      shippingPrice: 35.5,
      subtotal: 200,
      taxPrice: 0,
      totalOrderPrice: 215.5,
    });
    expect(order.shippingAddress.fullName).toBe(address.fullName);
    expect(Product.updateOne).toHaveBeenCalledWith(
      {
        _id: cart.items[0].product,
        isDeleted: { $ne: true },
        stock: { $gte: 2 },
      },
      { $inc: { sold: 2, stock: -2 } },
      { session },
    );
    expect(Order.prototype.save).toHaveBeenCalledWith({ session });
    expect(Order.prototype.populate).toHaveBeenCalledWith([
      {
        path: "shippingAddress.city",
        select: "name",
        options: { session },
        ordered: true,
      },
      {
        path: "shippingAddress.governorate",
        select: "name",
        options: { session },
        ordered: true,
      },
    ]);
    expect(Cart.deleteOne).toHaveBeenCalledWith(
      { _id: cart._id, user: userId },
      { session },
    );
    expect(Order.prototype.save.mock.invocationCallOrder[0]).toBeLessThan(
      Cart.deleteOne.mock.invocationCallOrder[0],
    );
  });

  test("preserves a zero total after a 100 percent discount", async () => {
    cart.totalPriceAfterDiscount = 0;
    expect((await placeOrder()).totalOrderPrice).toBe(35.5);
  });

  test.each([
    [
      "missing cart",
      () => Cart.findOne.mockReturnValue(sessionQuery(null)),
      404,
      "orders.cartNotFound",
    ],
    [
      "empty cart",
      () => {
        cart.items = [];
      },
      400,
      "orders.emptyCart",
    ],
    [
      "missing governorate",
      () => GovernmentModel.findById.mockReturnValue(sessionQuery(null)),
      404,
      "orders.governorateNotFound",
    ],
    [
      "city in another governorate",
      () => CityModel.findOne.mockReturnValue(sessionQuery(null)),
      400,
      "orders.invalidCity",
    ],
    [
      "negative shipping fee",
      () => {
        government.shappingPrice = -1;
      },
      409,
      "orders.shippingUnavailable",
    ],
    [
      "missing shipping fee",
      () => {
        government.shappingPrice = undefined;
      },
      409,
      "orders.shippingUnavailable",
    ],
    [
      "invalid price",
      () => {
        cart.totalPriceAfterDiscount = Number.NaN;
      },
      409,
      "orders.invalidCart",
    ],
    [
      "invalid quantity",
      () => {
        cart.items[0].quantity = -1;
      },
      409,
      "orders.invalidCart",
    ],
  ])(
    "rejects %s before changing inventory",
    async (_name, arrange, statusCode, message) => {
      arrange();
      await expect(placeOrder()).rejects.toMatchObject({ statusCode, message });
      expect(Product.updateOne).not.toHaveBeenCalled();
      expect(Order.prototype.save).not.toHaveBeenCalled();
      expect(Cart.deleteOne).not.toHaveBeenCalled();
    },
  );

  test("rejects insufficient stock and lets the transaction abort", async () => {
    Product.updateOne.mockResolvedValue({ modifiedCount: 0 });
    await expect(placeOrder()).rejects.toMatchObject({
      statusCode: 409,
      message: "orders.insufficientStock",
    });
    expect(Order.prototype.save).not.toHaveBeenCalled();
    expect(Cart.deleteOne).not.toHaveBeenCalled();
  });

  test.each(["save", "populate"])(
    "preserves the original %s error and does not remove the cart",
    async (method) => {
      const error = new Error("Database write failed");
      Order.prototype[method].mockRejectedValue(error);
      await expect(placeOrder()).rejects.toBe(error);
      expect(Cart.deleteOne).not.toHaveBeenCalled();
    },
  );

  test("rejects a cart consumed by another request so the transaction aborts", async () => {
    Cart.deleteOne.mockResolvedValue({ deletedCount: 0 });
    await expect(placeOrder()).rejects.toMatchObject({
      statusCode: 409,
      message: "orders.cartChanged",
    });
  });

  test("returns a service unavailable error when MongoDB does not support transactions", async () => {
    mongoose.connection.transaction.mockRejectedValue(
      new mongoose.mongo.MongoServerError({
        message: "Transactions require a replica set",
        code: 20,
      }),
    );
    await expect(placeOrder()).rejects.toMatchObject({
      statusCode: 503,
      message: "orders.checkoutUnavailable",
    });
  });

  test("localizes business errors before forwarding them to the global handler", async () => {
    Cart.findOne.mockReturnValue(sessionQuery(null));
    const response = { json: jest.fn(), status: jest.fn() };
    const next = jest.fn();

    await createCashOrder(
      {
        body: { shippingAddress: address },
        params: { cartId: cart._id.toString() },
        t: (key) => `Translated: ${key}`,
        user: { _id: userId },
      },
      response,
      next,
    );

    expect(next).toHaveBeenCalledWith(
      expect.objectContaining({
        statusCode: 404,
        message: "Translated: orders.cartNotFound",
      }),
    );
    expect(response.json).not.toHaveBeenCalled();
  });

  test("rejects an unauthenticated caller before starting checkout", async () => {
    const next = jest.fn();
    await createCashOrder({ user: undefined }, {}, next);
    expect(next).toHaveBeenCalledWith(
      expect.objectContaining({ statusCode: 401 }),
    );
    expect(mongoose.connection.transaction).not.toHaveBeenCalled();
  });
});
