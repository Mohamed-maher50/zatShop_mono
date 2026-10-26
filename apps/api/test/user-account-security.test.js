import { afterEach, beforeEach, expect, jest, test } from "@jest/globals";
import bcrypt from "bcryptjs";
import express from "express";
import jwt from "jsonwebtoken";
import request from "supertest";
import { globalError } from "../middlewares/errorMiddleware.js";
import User from "../models/userModel.js";

process.env.GOOGLE_CLIENT_ID = "test-client";
process.env.JWT_SECRET = "user-account-test";
process.env.JWT_EXPIRES_IN = "1h";
process.env.NODE_ENV = "test";
const { default: router } = await import("../routes/userRoute.js");
const app = express();
app.use(express.json());
app.use((req, _res, next) => {
  req.t = (key) => key;
  next();
});
app.use("/users", router);
app.use(globalError);
const id = "507f1f77bcf86cd799439011";
const targetId = "507f1f77bcf86cd799439012";
const token = jwt.sign({ id }, process.env.JWT_SECRET);
let currentUser;
beforeEach(() => {
  currentUser = { _id: id, role: "user" };
  jest
    .spyOn(User, "findById")
    .mockReturnValue({
      select: jest.fn().mockImplementation(async () => currentUser),
    });
});
afterEach(() => jest.restoreAllMocks());

test("deletes the authenticated account rather than reactivating it", async () => {
  const update = jest
    .spyOn(User, "findByIdAndUpdate")
    .mockResolvedValue(currentUser);
  const response = await request(app)
    .delete("/users/deleteMe")
    .auth(token, { type: "bearer" });
  expect(response.status).toBe(204);
  expect(update).toHaveBeenCalledWith(id, { isDeleted: true });
});
test("requires authentication before deleting an account", async () => {
  const update = jest.spyOn(User, "findByIdAndUpdate");
  expect((await request(app).delete("/users/deleteMe")).status).toBe(401);
  expect(update).not.toHaveBeenCalled();
});
test.each([null, "user", "manager"])(
  "denies password changes by user ID for %s",
  async (role) => {
    currentUser.role = role;
    const update = jest.spyOn(User, "findByIdAndUpdate");
    const call = request(app)
      .put(`/users/change-password/${targetId}`)
      .send({
        currentPassword: "OldSecret123!",
        password: "NewSecret456!",
        passwordConfirm: "NewSecret456!",
      });
    if (role) call.auth(token, { type: "bearer" });
    expect((await call).status).toBe(role ? 403 : 401);
    expect(update).not.toHaveBeenCalled();
  },
);
test("allows an administrator with the current password to change a target password", async () => {
  currentUser.role = "admin";
  currentUser.password = await bcrypt.hash("OldSecret123!", 4);
  const update = jest
    .spyOn(User, "findByIdAndUpdate")
    .mockResolvedValue({ _id: targetId });
  const response = await request(app)
    .put(`/users/change-password/${targetId}`)
    .auth(token, { type: "bearer" })
    .send({
      currentPassword: "OldSecret123!",
      password: "NewSecret456!",
      passwordConfirm: "NewSecret456!",
    });
  expect(response.status).toBe(200);
  expect(update).toHaveBeenCalledWith(
    targetId,
    expect.objectContaining({ passwordChangedAt: expect.any(Number) }),
    { new: true },
  );
});
