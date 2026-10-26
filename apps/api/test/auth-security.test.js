import {
  afterEach,
  beforeEach,
  describe,
  expect,
  jest,
  test,
} from "@jest/globals";
import bcrypt from "bcryptjs";
import crypto from "node:crypto";
import express from "express";
import jwt from "jsonwebtoken";
import request from "supertest";
import { OAuth2Client } from "google-auth-library";
import { globalError } from "../middlewares/errorMiddleware.js";
import User from "../models/userModel.js";

process.env.GOOGLE_CLIENT_ID = "test-client";
process.env.JWT_SECRET = "auth-security-test";
process.env.JWT_EXPIRES_IN = "1h";
process.env.NODE_ENV = "test";
const { default: router } = await import("../routes/authRoute.js");
const { auth } = await import("../controllers/authController.js");
const app = express();
app.use(express.json());
app.use((req, _res, next) => {
  req.t = (key) => key;
  next();
});
app.use("/auth", router);
app.get("/private", auth, (_req, res) => res.sendStatus(200));
app.use(globalError);
const hash = (value) => crypto.createHash("sha256").update(value).digest("hex");
const email = "customer@example.com";
const newPassword = "StrongNew456!";
const resetBody = { email, newPassword, passwordConfirm: newPassword };
let account;
let update;

beforeEach(() => {
  account = {
    _id: "507f1f77bcf86cd799439011",
    email,
    isDeleted: false,
    passwordResetCode: hash("123456"),
    passwordResetExpires: new Date(Date.now() + 60000),
    resetCodeVerified: false,
  };
  // An in-memory conditional update models one atomic MongoDB match/write.
  update = jest
    .spyOn(User, "findOneAndUpdate")
    .mockImplementation(async (filter, changes) => {
      if (
        !Object.entries(filter).every(([key, value]) =>
          key === "passwordResetExpires"
            ? account[key]?.getTime() > value.$gt
            : account[key] === value,
        )
      )
        return null;
      Object.assign(account, changes.$set);
      for (const key of Object.keys(changes.$unset ?? {})) delete account[key];
      return { ...account };
    });
});
afterEach(() => jest.restoreAllMocks());
const verify = (fields = {}) =>
  request(app)
    .post("/auth/verifyResetCode")
    .send({ email, resetCode: "123456", ...fields });
const reset = (resetToken, fields = {}) =>
  request(app)
    .put("/auth/resetPassword")
    .send({ ...resetBody, resetToken, ...fields });

describe("password reset proof", () => {
  test("rejects email and password alone even after code verification", async () => {
    account.resetCodeVerified = true;
    expect((await reset(undefined)).status).toBe(400);
    expect(update).not.toHaveBeenCalled();
  });
  test("requires the email when verifying a code", async () => {
    expect((await verify({ email: undefined })).status).toBe(400);
    expect(update).not.toHaveBeenCalled();
  });
  test("consumes the code and returns only a random reset capability", async () => {
    const response = await verify();
    expect(response.status).toBe(200);
    expect(response.body.resetToken).toMatch(/^[a-f0-9]{64}$/);
    expect(account.passwordResetCode).toBe(hash(response.body.resetToken));
    expect(account.passwordResetCode).not.toBe(response.body.resetToken);
    expect((await verify()).status).toBe(400);
  });
  test("binds verification to the email", async () => {
    expect((await verify({ email: "other@example.com" })).status).toBe(400);
  });
  test("rejects expired codes and disabled accounts", async () => {
    account.passwordResetExpires = new Date(Date.now() - 1);
    expect((await verify()).status).toBe(400);
    account.passwordResetExpires = new Date(Date.now() + 60000);
    account.isDeleted = true;
    expect((await verify()).status).toBe(400);
  });
  test("rejects a wrong token, wrong email, and expired proof", async () => {
    const { body } = await verify();
    expect((await reset("a".repeat(64))).status).toBe(400);
    expect(
      (await reset(body.resetToken, { email: "other@example.com" })).status,
    ).toBe(400);
    account.passwordResetExpires = new Date(Date.now() - 1);
    expect((await reset(body.resetToken)).status).toBe(400);
  });
  test("updates the hashed password and consumes a token only once under concurrent requests", async () => {
    const { body } = await verify();
    const results = await Promise.all([
      reset(body.resetToken),
      reset(body.resetToken),
    ]);
    expect(results.map((result) => result.status).sort()).toEqual([200, 400]);
    expect(await bcrypt.compare(newPassword, account.password)).toBe(true);
    expect(account.passwordChangedAt).toBeInstanceOf(Date);
    expect(account.passwordResetCode).toBeUndefined();
    expect(account.passwordResetExpires).toBeUndefined();
    expect(account.resetCodeVerified).toBeUndefined();
    expect(
      jwt.verify(
        results.find((result) => result.status === 200).body.token,
        process.env.JWT_SECRET,
      ).id,
    ).toBe(account._id);
  });
});

describe("authentication rejection", () => {
  test("rejects Google login for a disabled account", async () => {
    jest
      .spyOn(OAuth2Client.prototype, "verifyIdToken")
      .mockResolvedValue({ getPayload: () => ({ email }) });
    jest
      .spyOn(User, "findOne")
      .mockReturnValue({
        select: jest.fn().mockResolvedValue({ ...account, isDeleted: true }),
      });
    expect(
      (
        await request(app)
          .post("/auth/google")
          .send({ id_token: "test-google-proof" })
      ).status,
    ).toBe(401);
  });
  test("does not return the password hash after signup", async () => {
    jest
      .spyOn(User, "findOne")
      .mockReturnValue({ select: jest.fn().mockResolvedValue(null) });
    jest
      .spyOn(User, "create")
      .mockResolvedValue({
        _id: account._id,
        toObject: () => ({ ...account, password: "private-hash" }),
      });
    const response = await request(app)
      .post("/auth/signup")
      .send({
        email,
        name: "Test Person",
        password: newPassword,
        passwordConfirm: newPassword,
      });
    expect(response.status).toBe(201);
    expect(response.body.data.password).toBeUndefined();
  });
  test("rejects an existing token for a deleted user", async () => {
    jest.spyOn(User, "findById").mockReturnValue({
      select: jest.fn().mockResolvedValue({ ...account, isDeleted: true }),
    });
    const token = jwt.sign({ id: account._id }, process.env.JWT_SECRET);
    expect(
      (await request(app).get("/private").auth(token, { type: "bearer" }))
        .status,
    ).toBe(401);
  });
  test.each([
    "malformed",
    jwt.sign({ id: "user", exp: 1 }, process.env.JWT_SECRET),
  ])("returns 401 for an invalid or expired token", async (token) => {
    expect(
      (await request(app).get("/private").auth(token, { type: "bearer" }))
        .status,
    ).toBe(401);
  });
  test("excludes deleted accounts from password login", async () => {
    const find = jest
      .spyOn(User, "findOne")
      .mockReturnValue({ select: jest.fn().mockResolvedValue(null) });
    expect(
      (
        await request(app)
          .post("/auth/login")
          .send({ email, password: "StrongOld123!" })
      ).status,
    ).toBe(401);
    expect(find).toHaveBeenCalledWith({ email, isDeleted: false });
  });
});
