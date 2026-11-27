import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  expect,
  jest,
  test,
} from "@jest/globals";
import bcrypt from "bcryptjs";
import express from "express";
import { OAuth2Client } from "google-auth-library";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import nodemailer from "nodemailer";
import { MongoMemoryServer } from "mongodb-memory-server";
import request from "supertest";
import User from "../models/userModel.js";
import { globalError } from "../middlewares/errorMiddleware.js";

process.env.GOOGLE_CLIENT_ID = "hardening-test-client";
process.env.JWT_SECRET = "hardening-test-secret";
process.env.JWT_EXPIRES_IN = "1h";
process.env.NODE_ENV = "test";
const { default: authRouter } = await import("../routes/authRoute.js");
const { auth } = await import("../controllers/authController.js");
const app = express();
app.use(express.json());
app.use((req, _res, next) => {
  req.t = (key) => key;
  next();
});
app.use("/auth", authRouter);
app.get("/protected", auth, (_req, res) => res.json({ allowed: true }));
app.use(globalError);
let database;
let startupMessages;

beforeAll(async () => {
  database = await MongoMemoryServer.create();
  process.env.DB_URI = database.getUri();
  const log = jest.spyOn(console, "log").mockImplementation(() => {});
  const { dbConnection } = await import("../config/database.js");
  await dbConnection();
  startupMessages = log.mock.calls.flat().map(String);
  log.mockRestore();
  await User.init();
});
beforeEach(async () => {
  process.env.EMAIL_HOST = "smtp.example.test";
  process.env.EMAIL_PORT = "465";
  process.env.EMAIL_USERNAME = "sender@example.test";
  process.env.EMAIL_PASSWORD = "test-only";
  jest
    .spyOn(nodemailer, "createTransport")
    .mockReturnValue({ sendMail: jest.fn().mockResolvedValue({}) });
  await Promise.all(
    Object.values(mongoose.connection.collections).map((collection) =>
      collection.deleteMany({}),
    ),
  );
});
afterEach(() => jest.restoreAllMocks());
afterAll(async () => {
  await mongoose.disconnect();
  await database?.stop();
});

function googleClaims(claims = {}) {
  jest.spyOn(OAuth2Client.prototype, "verifyIdToken").mockResolvedValue({
    getPayload: () => ({
      sub: "google-subject-1",
      email: "audit@gmail.com",
      email_verified: true,
      name: "Audit Customer",
      ...claims,
    }),
  });
}
const googleLogin = () =>
  request(app).post("/auth/google").send({ id_token: "mock-google-token" });
const signup = () =>
  request(app).post("/auth/signup").send({
    name: "Audit Customer",
    email: "audit@example.com",
    password: "StrongSecret123!",
    passwordConfirm: "StrongSecret123!",
  });

test("rejects unverified Google emails before linking a local account", async () => {
  await User.create({
    name: "Audit Customer",
    email: "audit@gmail.com",
    role: "admin",
  });
  googleClaims({ email_verified: false });
  expect((await googleLogin()).status).toBe(401);
});

test("requires independent proof to link an external email to an existing account", async () => {
  await User.create({
    name: "Audit Customer",
    email: "audit@example.com",
    role: "admin",
  });
  googleClaims({ email: "audit@example.com" });
  expect((await googleLogin()).status).toBe(403);
});

test.each([
  { email: "audit@gmail.com" },
  { email: "audit@workspace.example", hd: "workspace.example" },
])(
  "safely migrates an authoritative Google identity for $email",
  async (claims) => {
    const user = await User.create({
      name: "Audit Customer",
      email: claims.email,
    });
    googleClaims(claims);
    const response = await googleLogin();
    expect(response.status).toBe(201);
    expect(response.body.data._id).toBe(user.id);
    expect((await User.findById(user.id).select("+googleSub")).googleSub).toBe(
      "google-subject-1",
    );
  },
);

test("rejects missing Google subject and invalid SDK verification", async () => {
  googleClaims({ sub: undefined });
  expect((await googleLogin()).status).toBe(401);
  jest.restoreAllMocks();
  jest
    .spyOn(OAuth2Client.prototype, "verifyIdToken")
    .mockRejectedValue(new Error("private-sdk-diagnostic"));
  const response = await googleLogin();
  expect(response.status).toBe(401);
  expect(response.text).not.toContain("private-sdk-diagnostic");
});

test("stores Google sub, keeps it private, and signs in after the provider email changes", async () => {
  googleClaims();
  const first = await googleLogin();
  expect(first.status).toBe(201);
  expect(first.body.data.googleSub).toBeUndefined();
  expect(
    (await User.findById(first.body.data._id).select("+googleSub")).googleSub,
  ).toBe("google-subject-1");
  jest.restoreAllMocks();
  googleClaims({ email: "changed@gmail.com" });
  const second = await googleLogin();
  expect(second.status).toBe(201);
  expect(second.body.data._id).toBe(first.body.data._id);
  expect(await User.countDocuments()).toBe(1);
});

test("does not replace a linked Google subject when another subject has the same email", async () => {
  googleClaims();
  await googleLogin();
  jest.restoreAllMocks();
  googleClaims({ sub: "another-google-subject" });
  expect((await googleLogin()).status).toBe(403);
});

test("rejects deleted accounts through password login, Google login, and an existing JWT", async () => {
  const user = await User.create({
    name: "Audit Customer",
    email: "audit@gmail.com",
    password: "StrongSecret123!",
  });
  await User.findByIdAndUpdate(user._id, { isDeleted: true });
  const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET);
  expect(
    (
      await request(app)
        .post("/auth/login")
        .send({ email: user.email, password: "StrongSecret123!" })
    ).status,
  ).toBe(401);
  googleClaims();
  expect((await googleLogin()).status).toBe(401);
  expect(
    (await request(app).get("/protected").auth(token, { type: "bearer" }))
      .status,
  ).toBe(401);
});

test("password reset atomically consumes its code and revokes same-second JWTs", async () => {
  const user = await User.create({
    name: "Audit Customer",
    email: "audit@example.com",
    password: "StrongSecret123!",
  });
  const login = await request(app)
    .post("/auth/login")
    .send({ email: user.email, password: "StrongSecret123!" });
  const { createHash } = await import("node:crypto");
  await User.findByIdAndUpdate(user._id, {
    passwordResetCode: createHash("sha256").update("123456").digest("hex"),
    passwordResetExpires: new Date(Date.now() + 600_000),
  });
  const body = {
    email: user.email,
    resetCode: "123456",
    newPassword: "AnotherSecret123!",
    passwordConfirm: "AnotherSecret123!",
  };
  const results = await Promise.all([
    request(app).put("/auth/resetPassword").send(body),
    request(app).put("/auth/resetPassword").send(body),
  ]);
  expect(results.map((result) => result.status).sort()).toEqual([200, 400]);
  const success = results.find((result) => result.status === 200);
  expect(
    (
      await request(app)
        .get("/protected")
        .auth(login.body.token, { type: "bearer" })
    ).status,
  ).toBe(401);
  expect(
    (
      await request(app)
        .get("/protected")
        .auth(success.body.token, { type: "bearer" })
    ).status,
  ).toBe(200);
  expect(
    await bcrypt.compare(
      body.newPassword,
      (await User.findById(user._id).select("+password")).password,
    ),
  ).toBe(true);
});

test("reset-code verification is scoped to the email address", async () => {
  const { createHash } = await import("node:crypto");
  await User.create({
    name: "Audit Customer",
    email: "owner@example.com",
    passwordResetCode: createHash("sha256").update("123456").digest("hex"),
    passwordResetExpires: new Date(Date.now() + 600_000),
  });
  expect(
    (
      await request(app)
        .post("/auth/verifyResetCode")
        .send({ email: "other@example.com", resetCode: "123456" })
    ).status,
  ).toBe(400);
});

test("millisecond JWT issuance distinguishes tokens on either side of a same-second password change", async () => {
  const { signAuthToken } = await import("../utils/authToken.js");
  const user = await User.create({
    name: "Audit Customer",
    email: "clock@example.com",
  });
  const second = Math.floor(Date.now() / 1000) * 1000;
  const clock = jest.spyOn(Date, "now").mockReturnValue(second + 100);
  const before = signAuthToken(user._id);
  clock.mockReturnValue(second + 600);
  const after = signAuthToken(user._id);
  clock.mockRestore();
  await User.findByIdAndUpdate(user.id, {
    passwordChangedAt: new Date(second + 500),
  });
  expect(
    (await request(app).get("/protected").auth(before, { type: "bearer" }))
      .status,
  ).toBe(401);
  expect(
    (await request(app).get("/protected").auth(after, { type: "bearer" }))
      .status,
  ).toBe(200);
});

test("limits code guesses by account even when requests come from different addresses", async () => {
  const limitedApp = express();
  limitedApp.set("trust proxy", "loopback");
  limitedApp.use(express.json());
  limitedApp.use((req, _res, next) => {
    req.t = (key) => key;
    next();
  });
  limitedApp.use("/auth", authRouter);
  limitedApp.use(globalError);
  const attempts = [];
  for (let index = 0; index < 6; index++)
    attempts.push(
      await request(limitedApp)
        .post("/auth/verifyResetCode")
        .set("X-Forwarded-For", `192.0.2.${index + 1}`)
        .send({ email: "audit@example.com", resetCode: "999999" }),
    );
  expect(
    attempts.slice(0, 5).every((response) => response.status === 400),
  ).toBe(true);
  expect(attempts[5].status).toBe(429);
  expect(Number(attempts[5].headers["retry-after"])).toBeGreaterThan(0);
  const reset = await request(limitedApp)
    .put("/auth/resetPassword")
    .set("X-Forwarded-For", "198.51.100.1")
    .send({
      email: "audit@example.com",
      resetCode: "999999",
      newPassword: "AnotherSecret123!",
      passwordConfirm: "AnotherSecret123!",
    });
  expect(reset.status).toBe(429);
});

test("the IP budget is atomic across concurrent requests and ignores untrusted forwarded headers", async () => {
  const attempts = await Promise.all(
    Array.from({ length: 31 }, (_, index) =>
      request(app)
        .post("/auth/login")
        .set("X-Forwarded-For", `192.0.2.${index + 1}`)
        .send({
          email: `ip-${index}@example.com`,
          password: "WrongPassword123!",
        }),
    ),
  );
  expect(attempts.filter((response) => response.status === 401)).toHaveLength(
    30,
  );
  expect(attempts.filter((response) => response.status === 429)).toHaveLength(
    1,
  );
});

test("IPv6 addresses in one /64 share a budget", async () => {
  const proxyApp = express();
  proxyApp.set("trust proxy", "loopback");
  proxyApp.use(express.json());
  proxyApp.use((req, _res, next) => {
    req.t = (key) => key;
    next();
  });
  proxyApp.use("/auth", authRouter);
  proxyApp.use(globalError);
  let response;
  for (let index = 0; index < 31; index++)
    response = await request(proxyApp)
      .post("/auth/login")
      .set("X-Forwarded-For", `2001:db8:abcd:12::${index + 1}`)
      .send({
        email: `ip-${index}@example.com`,
        password: "WrongPassword123!",
      });
  expect(response.status).toBe(429);
});

test("forgot-password responses do not disclose missing or deleted accounts", async () => {
  const sendMail = jest.fn().mockResolvedValue({});
  jest.spyOn(nodemailer, "createTransport").mockReturnValue({ sendMail });
  process.env.EMAIL_HOST = "smtp.example.test";
  process.env.EMAIL_PORT = "465";
  process.env.EMAIL_USERNAME = "sender@example.test";
  process.env.EMAIL_PASSWORD = "test-only";
  await User.create({ name: "Audit Customer", email: "active@example.com" });
  const deleted = await User.create({
    name: "Audit Customer",
    email: "deleted@example.com",
  });
  await User.findByIdAndUpdate(deleted.id, { isDeleted: true });
  const responses = [];
  for (const email of [
    "active@example.com",
    "missing@example.com",
    "deleted@example.com",
  ])
    responses.push(
      await request(app).post("/auth/forgotPasswords").send({ email }),
    );
  expect(responses.map((response) => response.status)).toEqual([200, 200, 200]);
  expect(responses[0].body).toEqual(responses[1].body);
  expect(responses[0].body).toEqual(responses[2].body);
  expect(sendMail).toHaveBeenCalledTimes(1);
});

test("signup responses omit password hashes and private security fields", async () => {
  const response = await signup();
  expect(response.status).toBe(201);
  expect(response.body.token).toBeUndefined();
  const user = (
    await User.findOne({ email: "audit@example.com" }).select(
      "+password +emailVerificationCode +emailVerificationExpires",
    )
  ).toJSON();
  for (const key of [
    "password",
    "passwordChangedAt",
    "passwordResetCode",
    "passwordResetExpires",
    "googleSub",
    "isDeleted",
  ])
    expect(user).not.toHaveProperty(key);
});

test("database startup does not print the connection URI", () => {
  expect(startupMessages.join(" ")).not.toContain(process.env.DB_URI);
});
