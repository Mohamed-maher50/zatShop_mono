import type { RequestHandler } from "express";
import asyncHandler from "express-async-handler";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import slugify from "slugify";

import { getJwtConfig } from "../config/env.js";
import { ApiError } from "../utils/apiError.js";
import * as factory from "./handlersFactory.js";
import User from "../models/userModel.js";

const signToken = (userId: unknown) => {
  const jwtConfig = getJwtConfig();

  return jwt.sign({ id: userId }, jwtConfig.secret, {
    expiresIn: jwtConfig.expiresIn as jwt.SignOptions["expiresIn"],
  });
};

export const setUserSlug: RequestHandler = (req, _res, next) => {
  if (typeof req.body.name === "string") {
    req.body.slug = slugify(req.body.name);
  }

  next();
};

const ensureEmailAvailable = (
  excludedUserId?: (request: Parameters<RequestHandler>[0]) => unknown,
): RequestHandler =>
  asyncHandler(async (req, _res, next) => {
    if (typeof req.body.email !== "string") {
      next();
      return;
    }

    const existingUser = await User.findOne({ email: req.body.email }).select(
      "_id",
    );
    const userId = excludedUserId?.(req);

    if (
      existingUser &&
      (!userId || existingUser._id.toString() !== String(userId))
    ) {
      next(new ApiError("E-mail already in use", 400));
      return;
    }

    next();
  });

export const ensureNewUserEmailAvailable = ensureEmailAvailable();
export const ensureUpdatedUserEmailAvailable = ensureEmailAvailable(
  (req) => req.params.id,
);
export const ensureLoggedUserEmailAvailable = ensureEmailAvailable(
  (req) => req.user?._id,
);

const ensureCurrentPasswordMatches = (
  getUserId: (request: Parameters<RequestHandler>[0]) => unknown,
): RequestHandler =>
  asyncHandler(async (req, _res, next) => {
    const user = await User.findById(getUserId(req)).select("+password");
    const passwordMatches =
      typeof user?.password === "string" &&
      (await bcrypt.compare(req.body.currentPassword, user.password));

    if (!passwordMatches) {
      next(new ApiError("Incorrect current password", 400));
      return;
    }

    next();
  });

export const ensureTargetUserCurrentPassword = ensureCurrentPasswordMatches(
  (req) => req.params.id,
);
export const ensureLoggedUserCurrentPassword = ensureCurrentPasswordMatches(
  (req) => req.user!._id,
);
// @desc      Get all users
// @route     GET /api/v1/users
// @access    Private/Admin
export const getUsers = factory.getAll(User, "Users");

// @desc      Get specific user by id
// @route     GET /api/v1/users/:id
// @access    Private/Admin
export const getUser = factory.getOne(User);

// @desc      Create user
// @route     POST /api/v1/users
// @access    Private/Admin
export const createUser: RequestHandler = asyncHandler(
  async (req, res, _next) => {
    const user = await User.create({
      name: req.body.name,
      slug: req.body.slug,
      email: req.body.email,
      phone: req.body.phone,
      profileImg: req.body.profileImg,
      password: req.body.password,
    });

    res.status(201).json({ data: user });
  },
);

// @desc      Update user data without password
// @route     PATCH /api/v1/users/:id
// @access    Private/Admin
export const updateUser: RequestHandler = asyncHandler(
  async (req, res, next) => {
    const document = await User.findByIdAndUpdate(
      req.params.id,
      {
        name: req.body.name,
        slug: req.body.slug,
        email: req.body.email,
        phone: req.body.phone,
        role: req.body.role,
        isDeleted: req.body.isDeleted,
      },
      { new: true },
    );

    if (!document) {
      next(
        new ApiError(`No document found for this id: ${req.params.id}`, 404),
      );
      return;
    }

    res.status(200).json({ data: document });
  },
);

// @desc      Update user password
// @route     PATCH /api/v1/users/:id/password
// @access    Private/Admin
export const updateUserPassword: RequestHandler = asyncHandler(
  async (req, res, next) => {
    const document = await User.findByIdAndUpdate(
      req.params.id,
      {
        password: await bcrypt.hash(req.body.password, 12),
        passwordChangedAt: Date.now(),
      },
      { new: true },
    );

    if (!document) {
      next(
        new ApiError(`No document found for this id: ${req.params.id}`, 404),
      );
      return;
    }

    res.status(200).json({ data: document });
  },
);

// @desc     Delete user
// @route    DELETE /api/v1/users/:id
// @access   Private/Admin
export const deleteUser = factory.deleteOne(User);

// @desc    Update logged-in user password
// @route   PUT /api/v1/users/changeMyPassword
// @access  Private/Protect
export const updateLoggedUserPassword: RequestHandler = asyncHandler(
  async (req, res, _next) => {
    const user = await User.findByIdAndUpdate(
      req.user!._id,
      {
        password: await bcrypt.hash(req.body.password, 12),
        passwordChangedAt: Date.now(),
      },
      { new: true },
    );

    const token = signToken(user!._id);

    res.status(200).json({ data: user, token });
  },
);

// Utility to filter allowed fields
const filterObject = (
  obj: Record<string, unknown>,
  ...allowedFields: string[]
) => {
  const newBodyObj: Record<string, unknown> = {};
  Object.keys(obj).forEach((key) => {
    if (allowedFields.includes(key)) newBodyObj[key] = obj[key];
  });
  return newBodyObj;
};

// @desc    Update logged-in user data
// @route   PUT /api/v1/users/updateMe
// @access  Private/Protect
export const updateLoggedUserData: RequestHandler = asyncHandler(
  async (req, res, _next) => {
    const allowedBodyFields = filterObject(
      req.body,
      "name",
      "email",
      "phone",
      "image",
    );

    const updatedUser = await User.findByIdAndUpdate(
      req.user!.id,
      allowedBodyFields,
      {
        new: true,
      },
    );

    res.status(200).json({
      status: "success",
      data: { user: updatedUser },
    });
  },
);

// @desc    Get logged-in user data
// @route   GET /api/v1/users/getMe
// @access  Private/Protect
export const getLoggedUserData: RequestHandler = asyncHandler(
  (req, res, next) => {
    req.params.id = req.user!._id.toString();
    next();
  },
);

// @desc    Delete logged-in user
// @route   DELETE /api/v1/users/deleteMe
// @access  Private/Protect
export const deleteLoggedUser: RequestHandler = asyncHandler(
  async (req, res, _next) => {
    await User.findByIdAndUpdate(req.user!._id, { isDeleted: false });
    res.status(204).json({ status: "success" });
  },
);
