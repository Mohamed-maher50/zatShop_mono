import { afterEach, describe, expect, jest, test } from "@jest/globals";
import express from "express";
import jwt from "jsonwebtoken";
import request from "supertest";
import { globalError } from "../middlewares/errorMiddleware.js";
import Brand from "../models/brandModel.js";
import User from "../models/userModel.js";

process.env.GOOGLE_CLIENT_ID = "test-client";
process.env.JWT_SECRET = "brand-authorization-test";
process.env.JWT_EXPIRES_IN = "1h";
process.env.NODE_ENV = "test";
const { default: router } = await import("../routes/brandRoute.js");
const app = express();
app.use((req, _res, next) => {
  req.t = (key) => key;
  next();
});
app.use("/brands", router);
app.use(globalError);
afterEach(() => jest.restoreAllMocks());

describe("brand bulk deletion", () => {
  test("generates an ID for new brands without a client-provided ID", () => {
    const first = new Brand({ name: "First Brand" });
    const second = new Brand({ name: "Second Brand" });
    expect(first._id).toBeDefined();
    expect(first._id.toString()).not.toBe(second._id.toString());
  });
  test.each([null, "user", "manager", "admin"])(
    "enforces admin access for %s",
    async (role) => {
      const remove = jest
        .spyOn(Brand, "deleteMany")
        .mockResolvedValue({ deletedCount: 0 });
      jest
        .spyOn(User, "findById")
        .mockReturnValue({ select: jest.fn().mockResolvedValue({ role }) });
      const call = request(app).delete("/brands");
      if (role)
        call.auth(
          jwt.sign({ id: "507f1f77bcf86cd799439011" }, process.env.JWT_SECRET),
          { type: "bearer" },
        );
      const response = await call;
      expect(response.status).toBe(role === "admin" ? 204 : role ? 403 : 401);
      expect(remove).toHaveBeenCalledTimes(role === "admin" ? 1 : 0);
    },
  );
});
