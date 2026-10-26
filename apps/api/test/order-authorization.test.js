import {
  afterEach,
  beforeEach,
  describe,
  expect,
  jest,
  test,
} from "@jest/globals";
import express from "express";
import jwt from "jsonwebtoken";
import request from "supertest";
import { globalError } from "../middlewares/errorMiddleware.js";
import Order from "../models/orderModel.js";
import User from "../models/userModel.js";

process.env.GOOGLE_CLIENT_ID = "test-client";
process.env.JWT_SECRET = "order-authorization-test";
process.env.JWT_EXPIRES_IN = "1h";
process.env.STRIPE_SECRET_KEY = "sk_test_placeholder";
process.env.NODE_ENV = "test";
const { default: router } = await import("../routes/orderRoute.js");
const app = express();
app.use((req, _res, next) => {
  req.t = (key) => key;
  next();
});
app.use("/orders", router);
app.use(globalError);
const userId = "507f1f77bcf86cd799439011";
const orderId = "507f1f77bcf86cd799439012";
const token = jwt.sign({ id: userId }, process.env.JWT_SECRET);
let currentUser;
beforeEach(() => {
  currentUser = { _id: userId, role: "user" };
  jest
    .spyOn(User, "findById")
    .mockReturnValue({
      select: jest.fn().mockImplementation(async () => currentUser),
    });
});
afterEach(() => jest.restoreAllMocks());

describe("order ownership", () => {
  test("scopes a customer lookup to their account and hides other orders", async () => {
    const find = jest.spyOn(Order, "findOne").mockResolvedValue(null);
    const response = await request(app)
      .get(`/orders/${orderId}`)
      .auth(token, { type: "bearer" });
    expect(response.status).toBe(404);
    expect(find).toHaveBeenCalledWith({ _id: orderId, user: userId });
  });
  test("returns the customer's own order", async () => {
    jest
      .spyOn(Order, "findOne")
      .mockResolvedValue({ _id: orderId, user: userId });
    const response = await request(app)
      .get(`/orders/${orderId}`)
      .auth(token, { type: "bearer" });
    expect(response.status).toBe(200);
    expect(response.body.data.user).toBe(userId);
  });
  test.each(["admin", "manager"])(
    "allows %s to read other customers' orders",
    async (role) => {
      currentUser.role = role;
      const find = jest
        .spyOn(Order, "findOne")
        .mockResolvedValue({ _id: orderId, user: "another-customer" });
      const response = await request(app)
        .get(`/orders/${orderId}`)
        .auth(token, { type: "bearer" });
      expect(response.status).toBe(200);
      expect(find).toHaveBeenCalledWith({ _id: orderId });
    },
  );
});

describe.each(["pay", "deliver"])("order %s permission", (action) => {
  test.each([null, "user", "admin", "manager"])(
    "checks %s before mutating an order",
    async (role) => {
      currentUser.role = role;
      const save = jest.fn().mockResolvedValue({ _id: orderId });
      const order = { save };
      const find = jest.spyOn(Order, "findById").mockResolvedValue(order);
      const call = request(app).patch(`/orders/${orderId}/${action}`);
      if (role) call.auth(token, { type: "bearer" });
      const response = await call;
      const allowed = role === "admin" || role === "manager";
      expect(response.status).toBe(allowed ? 200 : role ? 403 : 401);
      expect(find).toHaveBeenCalledTimes(allowed ? 1 : 0);
      expect(save).toHaveBeenCalledTimes(allowed ? 1 : 0);
      if (allowed)
        expect(order[action === "pay" ? "isPaid" : "isDelivered"]).toBe(true);
    },
  );
  test("returns 404 to staff for a missing order", async () => {
    currentUser.role = "admin";
    jest.spyOn(Order, "findById").mockResolvedValue(null);
    expect(
      (
        await request(app)
          .patch(`/orders/${orderId}/${action}`)
          .auth(token, { type: "bearer" })
      ).status,
    ).toBe(404);
  });
});
