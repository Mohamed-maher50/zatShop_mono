import crypto from "node:crypto";

import {
  afterEach,
  beforeEach,
  describe,
  expect,
  jest,
  test,
} from "@jest/globals";
import express from "express";
import request from "supertest";

import { globalError } from "../middlewares/errorMiddleware.js";
import User from "../models/userModel.js";
import { AuthAttempt } from "../models/authAttemptModel.js";

process.env.GOOGLE_CLIENT_ID = "test-client";
process.env.JWT_SECRET = "password-reset-test";
process.env.JWT_EXPIRES_IN = "1h";
process.env.NODE_ENV = "test";

const { default: authRouter } = await import("../routes/authRoute.js");
const app = express();
app.use(express.json());
app.use((req, _res, next) => {
  req.t = (key) => key;
  next();
});
app.use("/auth", authRouter);
app.use(globalError);

afterEach(() => jest.restoreAllMocks());
beforeEach(() => {
  jest.spyOn(AuthAttempt, "init").mockResolvedValue(AuthAttempt);
  jest
    .spyOn(AuthAttempt, "findOneAndUpdate")
    .mockResolvedValue({ attempts: 1 });
});

describe("reset password", () => {
  const body = {
    email: "ada@example.com",
    newPassword: "NewSecret123!",
    passwordConfirm: "NewSecret123!",
  };

  test("checks the code and expiry again on the final request", async () => {
    const findOne = jest
      .spyOn(User, "findOneAndUpdate")
      .mockResolvedValue(null);

    const response = await request(app)
      .put("/auth/resetPassword")
      .send({ ...body, resetCode: "999999" });

    expect(response.status).toBe(400);
    expect(findOne).toHaveBeenCalledWith(
      {
        email: body.email,
        isDeleted: { $ne: true },
        passwordResetCode: crypto
          .createHash("sha256")
          .update("999999")
          .digest("hex"),
        passwordResetExpires: { $gt: expect.any(Number) },
      },
      expect.objectContaining({
        $unset: expect.objectContaining({
          passwordResetCode: "",
          passwordResetExpires: "",
        }),
      }),
      { returnDocument: "after" },
    );
  });

  test("rejects a reset request without a code", async () => {
    const findOne = jest.spyOn(User, "findOne");
    const response = await request(app).put("/auth/resetPassword").send(body);
    expect(response.status).toBe(400);
    expect(findOne).not.toHaveBeenCalled();
  });
});
