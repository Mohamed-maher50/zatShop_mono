import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  expect,
  jest,
  test,
} from "@jest/globals";
import crypto from "node:crypto";
import express from "express";
import { OAuth2Client } from "google-auth-library";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import nodemailer from "nodemailer";
import request from "supertest";
import User from "../models/userModel.js";
import { globalError } from "../middlewares/errorMiddleware.js";

process.env.GOOGLE_CLIENT_ID = "activation-client";
process.env.JWT_SECRET = "activation-test-secret";
process.env.JWT_EXPIRES_IN = "1h";
process.env.NODE_ENV = "test";
process.env.EMAIL_HOST = "smtp.example.test";
process.env.EMAIL_PORT = "465";
process.env.EMAIL_USERNAME = "sender@example.test";
process.env.EMAIL_PASSWORD = "test-only-password";
process.env.EMAIL_FROM = "ZAT Shop <sender@example.test>";
const { default: router } = await import("../routes/authRoute.js");
const { auth } = await import("../controllers/authController.js");
const app = express();
app.use(express.json());
app.use((req, _res, next) => {
  req.t = (key) => key;
  req.language = req.get("Accept-Language");
  next();
});
app.use("/auth", router);
app.get("/private", auth, (_req, res) => res.json({ allowed: true }));
app.use(globalError);
let database;
let sendMail;
const registration = {
  name: "Audit Customer",
  email: "new@example.com",
  password: "StrongSecret123!",
  passwordConfirm: "StrongSecret123!",
};
let activationToken = "x".repeat(64);
const signup = async () => {
  const response = await request(app).post("/auth/signup").send(registration);
  activationToken = response.body.activationToken;
  return response;
};
const activation = (code) =>
  request(app).post("/auth/activate").send({
    email: registration.email,
    verificationCode: code,
    activationToken,
  });
const mailedCode = () =>
  sendMail.mock.calls.at(-1)[0].text.match(/\b\d{6}\b/)[0];
beforeAll(async () => {
  database = await MongoMemoryServer.create();
  await mongoose.connect(database.getUri());
  await User.init();
});
beforeEach(async () => {
  process.env.EMAIL_PORT = "465";
  activationToken = "x".repeat(64);
  await Promise.all(
    Object.values(mongoose.connection.collections).map((collection) =>
      collection.deleteMany({}),
    ),
  );
  sendMail = jest.fn().mockResolvedValue({});
  jest.spyOn(nodemailer, "createTransport").mockReturnValue({ sendMail });
});
afterEach(() => jest.restoreAllMocks());
afterAll(async () => {
  await mongoose.disconnect();
  await database?.stop();
});

test("new signup sends a code and never returns a login token", async () => {
  const response = await signup();
  expect(response.status).toBe(201);
  expect(response.body).toMatchObject({
    verificationRequired: true,
    emailSent: true,
  });
  expect(response.body.token).toBeUndefined();
  expect(response.body.data).toBeUndefined();
  const user = await User.findOne({ email: registration.email }).select(
    "+emailVerificationCode +emailVerificationExpires",
  );
  expect(user.emailVerificationRequired).toBe(true);
  expect(user.emailVerifiedAt).toBeFalsy();
  expect(user.emailVerificationCode).toBe(
    crypto.createHash("sha256").update(mailedCode()).digest("hex"),
  );
  expect(user.emailVerificationExpires.getTime()).toBeGreaterThan(Date.now());
  expect(JSON.stringify(user)).not.toContain(user.emailVerificationCode);
});

test("pending accounts cannot use password login or a previously issued JWT", async () => {
  await signup();
  const login = await request(app)
    .post("/auth/login")
    .send({ email: registration.email, password: registration.password });
  expect(login.status).toBe(403);
  expect(login.body.code).toBe("EMAIL_NOT_VERIFIED");
  const user = await User.findOne({ email: registration.email });
  const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET);
  expect(
    (await request(app).get("/private").auth(token, { type: "bearer" })).status,
  ).toBe(403);
});

test("activation consumes the code once and allows password login", async () => {
  await signup();
  const code = mailedCode();
  const results = await Promise.all([activation(code), activation(code)]);
  expect(results.map((response) => response.status).sort()).toEqual([200, 400]);
  const user = await User.findOne({ email: registration.email }).select(
    "+emailVerificationCode +emailVerificationExpires",
  );
  expect(user.emailVerificationRequired).toBe(false);
  expect(user.emailVerifiedAt).toBeInstanceOf(Date);
  expect(user.emailVerificationCode).toBeUndefined();
  expect(user.emailVerificationExpires).toBeUndefined();
  expect(sendMail).toHaveBeenCalledTimes(2);
  expect(sendMail.mock.calls.at(-1)[0].html).toContain('lang="ar"');
  expect(sendMail.mock.calls.at(-1)[0].subject).toBe("Zat House — حسابك جاهز");
  expect(
    (
      await request(app)
        .post("/auth/login")
        .send({ email: registration.email, password: registration.password })
    ).status,
  ).toBe(200);
});

test("wrong ticket, wrong email, expired codes and deleted accounts cannot be activated", async () => {
  await signup();
  const code = mailedCode();
  expect(
    (
      await request(app)
        .post("/auth/activate")
        .send({
          email: registration.email,
          activationToken: "x".repeat(64),
          verificationCode: code,
        })
    ).status,
  ).toBe(400);
  expect(
    (
      await request(app).post("/auth/activate").send({
        email: "other@example.com",
        activationToken,
        verificationCode: code,
      })
    ).status,
  ).toBe(400);
  await User.updateOne(
    { email: registration.email },
    { emailVerificationExpires: new Date(Date.now() - 1) },
  );
  expect((await activation(code)).status).toBe(400);
  await User.updateOne(
    { email: registration.email },
    {
      emailVerificationExpires: new Date(Date.now() + 600_000),
      isDeleted: true,
    },
  );
  expect((await activation(code)).status).toBe(400);
});

test("resend rotates the old code and does not disclose missing accounts", async () => {
  jest
    .spyOn(crypto, "randomInt")
    .mockReturnValueOnce(123456)
    .mockReturnValueOnce(654321);
  await signup();
  const old = mailedCode();
  const resend = await request(app)
    .post("/auth/resendActivation")
    .send({ email: registration.email });
  expect(resend.status).toBe(200);
  const fresh = mailedCode();
  expect(fresh).not.toBe(old);
  const missing = await request(app)
    .post("/auth/resendActivation")
    .send({ email: "missing@example.com" });
  expect(missing.body).toEqual(resend.body);
  expect(sendMail).toHaveBeenCalledTimes(2);
  expect((await activation(old)).status).toBe(400);
  expect((await activation(fresh)).status).toBe(200);
});

test("delivery failure leaves signup pending and reports that the email was not sent", async () => {
  sendMail.mockRejectedValue(new Error("private SMTP diagnostic"));
  const log = jest.spyOn(console, "error").mockImplementation(() => {});
  const response = await signup();
  expect(response.status).toBe(201);
  expect(response.body).toMatchObject({
    verificationRequired: true,
    emailSent: false,
  });
  expect(response.body.token).toBeUndefined();
  expect(response.text).not.toContain("private SMTP diagnostic");
  expect(log.mock.calls.flat().join(" ")).not.toContain(
    "private SMTP diagnostic",
  );
});

test("activation guesses and resend requests have persistent account limits", async () => {
  const guesses = [];
  for (let index = 0; index < 6; index++)
    guesses.push(await activation("999999"));
  expect(guesses.slice(0, 5).every((response) => response.status === 400)).toBe(
    true,
  );
  expect(guesses[5].status).toBe(429);
  const resends = [];
  for (let index = 0; index < 4; index++)
    resends.push(
      await request(app)
        .post("/auth/resendActivation")
        .send({ email: registration.email }),
    );
  expect(resends[3].status).toBe(429);
});

test("legacy accounts remain usable and new Google accounts are email verified", async () => {
  const legacy = await User.create({
    name: registration.name,
    email: registration.email,
    password: registration.password,
  });
  expect(
    (
      await request(app)
        .post("/auth/login")
        .send({ email: legacy.email, password: registration.password })
    ).status,
  ).toBe(200);
  jest.spyOn(OAuth2Client.prototype, "verifyIdToken").mockResolvedValue({
    getPayload: () => ({
      sub: "activation-subject",
      email: "google@gmail.com",
      email_verified: true,
      name: "Google Customer",
    }),
  });
  const response = await request(app)
    .post("/auth/google")
    .send({ id_token: "mock-token" });
  expect(response.status).toBe(201);
  expect(
    (await User.findById(response.body.data._id)).emailVerifiedAt,
  ).toBeInstanceOf(Date);
});

test("password recovery proves ownership and safely activates a pending account with a new password", async () => {
  await signup();
  await request(app)
    .post("/auth/forgotPasswords")
    .send({ email: registration.email });
  const response = await request(app).put("/auth/resetPassword").send({
    email: registration.email,
    resetCode: mailedCode(),
    newPassword: "AnotherSecret123!",
    passwordConfirm: "AnotherSecret123!",
  });
  expect(response.status).toBe(200);
  expect(sendMail.mock.calls.at(-1)[0].subject).toBe(
    "Zat House — تم تغيير كلمة المرور",
  );
  const user = await User.findOne({ email: registration.email });
  expect(user.emailVerificationRequired).toBe(false);
  expect(user.emailVerifiedAt).toBeInstanceOf(Date);
  expect(
    (
      await request(app)
        .get("/private")
        .auth(response.body.token, { type: "bearer" })
    ).status,
  ).toBe(200);
});

test("verified Google ownership activates pending registration without keeping its unverified password", async () => {
  await signup();
  await User.updateOne(
    { email: registration.email },
    { email: "pending@gmail.com" },
  );
  jest.spyOn(OAuth2Client.prototype, "verifyIdToken").mockResolvedValue({
    getPayload: () => ({
      sub: "pending-google-subject",
      email: "pending@gmail.com",
      email_verified: true,
      name: "Google Customer",
    }),
  });
  const response = await request(app)
    .post("/auth/google")
    .send({ id_token: "mock-token" });
  expect(response.status).toBe(201);
  const user = await User.findById(response.body.data._id).select(
    "+password +emailVerificationCode",
  );
  expect(user.emailVerificationRequired).toBe(false);
  expect(user.password).toBeUndefined();
  expect(user.emailVerificationCode).toBeUndefined();
});

test.each([
  [465, true],
  [587, false],
])(
  "mail transport uses the configured sender and TLS mode on port %s",
  async (port, secure) => {
    process.env.EMAIL_PORT = String(port);
    const { sendEmail } = await import("../utils/sendEmail.js");
    await sendEmail({
      email: "recipient@example.test",
      template: { type: "account_activated", locale: "en" },
    });
    expect(nodemailer.createTransport).toHaveBeenCalledWith(
      expect.objectContaining({ port, secure, requireTLS: true }),
    );
    expect(sendMail).toHaveBeenCalledWith(
      expect.objectContaining({ from: process.env.EMAIL_FROM }),
    );
  },
);

test("email language follows the request for registration and confirmation", async () => {
  const localizedSignup = await request(app)
    .post("/auth/signup")
    .set("Accept-Language", "en-US")
    .send(registration);
  expect(sendMail.mock.calls.at(-1)[0].subject).toBe(
    "Zat House — Verify your email",
  );
  expect(sendMail.mock.calls.at(-1)[0].html).toContain('lang="en"');
  const response = await request(app)
    .post("/auth/activate")
    .set("Accept-Language", "en")
    .send({
      email: registration.email,
      verificationCode: mailedCode(),
      activationToken: localizedSignup.body.activationToken,
    });
  expect(response.status).toBe(200);
  expect(sendMail.mock.calls.at(-1)[0].subject).toBe(
    "Zat House — Your account is ready",
  );
});

test("confirmation delivery failure does not fail an activated account", async () => {
  await signup();
  const code = mailedCode();
  sendMail.mockRejectedValue(new Error("private SMTP diagnostic"));
  const log = jest.spyOn(console, "error").mockImplementation(() => {});
  expect((await activation(code)).status).toBe(200);
  expect(
    (await User.findOne({ email: registration.email }))
      .emailVerificationRequired,
  ).toBe(false);
  expect(log.mock.calls.flat().join(" ")).not.toContain(
    "private SMTP diagnostic",
  );
});

test("activation accepts only the code and registration ticket, without a password", async () => {
  const signupResponse = await signup();
  expect(signupResponse.body.activationToken).toEqual(expect.any(String));
  const response = await request(app).post("/auth/activate").send({
    email: registration.email,
    verificationCode: mailedCode(),
    activationToken: signupResponse.body.activationToken,
  });
  expect(response.status).toBe(200);
  expect(response.body.token).toEqual(expect.any(String));
  expect(
    (
      await request(app)
        .get("/private")
        .auth(signupResponse.body.activationToken, { type: "bearer" })
    ).status,
  ).not.toBe(200);
});

test("activation tickets expire, are not API access tokens, and are bound to the original password", async () => {
  await signup();
  const code = mailedCode();
  const ticket = activationToken;
  expect(
    (await request(app).get("/private").auth(ticket, { type: "bearer" }))
      .status,
  ).not.toBe(200);
  const { exp: _exp, iat: _iat, ...claims } = jwt.decode(ticket);
  activationToken = jwt.sign(claims, process.env.JWT_SECRET, { expiresIn: -1 });
  expect((await activation(code)).status).toBe(400);
  activationToken = ticket;
  await User.updateOne(
    { email: registration.email },
    { password: "a-different-password-hash" },
  );
  expect((await activation(code)).status).toBe(400);
});

test("password changes during confirmation delivery revoke the activation access token", async () => {
  await signup();
  const code = mailedCode();
  let release;
  let started;
  const delivery = new Promise((resolve) => {
    release = resolve;
  });
  const sending = new Promise((resolve) => {
    started = resolve;
  });
  sendMail.mockImplementationOnce(() => {
    started();
    return delivery;
  });
  const activating = activation(code).then((response) => response);
  await sending;
  const changedAt = Date.now() + 1000;
  await User.updateOne(
    { email: registration.email },
    { passwordChangedAt: new Date(changedAt) },
  );
  jest.spyOn(Date, "now").mockReturnValue(changedAt + 1000);
  release({});
  const response = await activating;
  expect(response.status).toBe(200);
  expect(
    (
      await request(app)
        .get("/private")
        .auth(response.body.token, { type: "bearer" })
    ).status,
  ).toBe(401);
});
