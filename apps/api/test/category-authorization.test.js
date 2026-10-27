import { afterEach, describe, expect, jest, test } from "@jest/globals";
import express from "express";
import jwt from "jsonwebtoken";
import request from "supertest";
import { globalError } from "../middlewares/errorMiddleware.js";
import { CategoryModel } from "../models/categoryModel.js";
import User from "../models/userModel.js";

process.env.GOOGLE_CLIENT_ID = "test-client";
process.env.JWT_SECRET = "category-authorization-test";
process.env.JWT_EXPIRES_IN = "1h";
process.env.NODE_ENV = "test";
const { default: router } = await import("../routes/categoryRoute.js");
const app = express();
app.use((req, _res, next) => {
  req.t = (key) => key;
  next();
});
app.use("/categories", router);
app.use(globalError);
afterEach(() => jest.restoreAllMocks());

describe("category bulk deletion", () => {
  test.each([null, "user", "manager", "admin"])(
    "enforces admin access for %s",
    async (role) => {
      const remove = jest
        .spyOn(CategoryModel, "deleteMany")
        .mockResolvedValue({ deletedCount: 0 });
      jest
        .spyOn(User, "findById")
        .mockReturnValue({ select: jest.fn().mockResolvedValue({ role }) });
      const call = request(app).delete("/categories");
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
