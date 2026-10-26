import crypto from "crypto";
import type { RequestHandler } from "express";
import asyncHandler from "express-async-handler";
import jwt from "jsonwebtoken";
import slugify from "slugify";
import bcrypt from "bcryptjs";
import { OAuth2Client } from "google-auth-library";

import { getGoogleClientId, getJwtConfig } from "../config/env.js";
import { ApiError } from "../utils/apiError.js";
import { sendEmail } from "../utils/sendEmail.js";
import User from "../models/userModel.js";
import type { AuthenticatedUser } from "../types/express.js";
import type {
  ResetPasswordRequest,
  VerifyResetCodeRequest,
} from "../schemas/authRequest.schema.js";

const googleClient = new OAuth2Client(getGoogleClientId());

const signToken = (userId: unknown) => {
  const jwtConfig = getJwtConfig();
  return jwt.sign({ id: userId }, jwtConfig.secret, {
    expiresIn: jwtConfig.expiresIn as jwt.SignOptions["expiresIn"],
  });
};

export const setSignupSlug: RequestHandler = (req, _res, next) => {
  req.body.slug = slugify(req.body.name);
  next();
};

export const ensureSignupEmailAvailable: RequestHandler = asyncHandler(
  async (req, _res, next) => {
    const existingUser = await User.findOne({ email: req.body.email }).select(
      "_id",
    );

    if (existingUser) {
      next(new ApiError("E-mail already in use", 400));
      return;
    }

    next();
  },
);
// @desc      Signup
// @route     POST /api/v1/auth/signup
// @access    Public
export const google: RequestHandler = asyncHandler(async (req, res, _next) => {
  const { id_token } = req.body;
  if (!id_token) {
    throw new ApiError("ID token is required", 400);
  }
  const ticket = await googleClient.verifyIdToken({
    idToken: id_token,
    audience: getGoogleClientId(),
  });
  const payload = ticket.getPayload();
  if (!payload) throw new ApiError("Invalid token payload", 404);

  let user = await User.findOne({ email: payload.email }).select("+isDeleted");
  if (!user) {
    user = await User.create({
      email: payload.email,
      role: "user",
      name: payload.name,
      image: payload.picture,
    });
  }
  if (user.isDeleted) {
    throw new ApiError("This account is unavailable", 401);
  }
  const token = signToken(user._id);

  res.status(201).json({ data: user, token });
});

// @desc      Signup
// @route     POST /api/v1/auth/signup
// @access    Public
export const signup: RequestHandler = asyncHandler(async (req, res, _next) => {
  const user = await User.create({
    name: req.body.name,
    slug: req.body.slug,
    email: req.body.email,
    phone: req.body.phone,
    password: req.body.password,
  });

  const token = signToken(user._id);
  const publicUser = user.toObject();
  delete publicUser.password;
  res.status(201).json({ data: publicUser, token });
});

// @desc      Login
// @route     POST /api/v1/auth/login
// @access    Public
export const login: RequestHandler = asyncHandler(async (req, res, next) => {
  const user = await User.findOne({
    email: req.body.email,
    isDeleted: false,
  }).select("+password");

  let isCorrectPassword = false;
  if (user && user.password) {
    isCorrectPassword = await bcrypt.compare(req.body.password, user.password);
  }

  if (!user || !isCorrectPassword) {
    next(new ApiError("Incorrect email or password", 401));
    return;
  }

  const token = signToken(user._id);

  const userObj = user.toObject();
  delete userObj.password;

  res.status(200).json({ data: userObj, token });
});

// @desc      Authenticate user (check if logged in)
// @route     Used as middleware for protected routes
// @access    Private
export const auth: RequestHandler = asyncHandler(async (req, res, next) => {
  let token;
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    token = req.headers.authorization.split(" ")[1];
  }

  if (!token) {
    next(
      new ApiError("You are not logged in. Please login to get access", 401),
    );
    return;
  }

  const decoded = jwt.verify(token, getJwtConfig().secret) as jwt.JwtPayload;

  const currentUser = await User.findById(decoded.id).select(
    "+passwordChangedAt +isDeleted",
  );

  if (!currentUser || currentUser.isDeleted) {
    next(
      new ApiError(
        "The user that belong to this token does no longer exist",
        401,
      ),
    );
    return;
  }

  // Check if user changed password after token was issued
  if (currentUser.passwordChangedAt && decoded.iat) {
    const passChangedTimestamp = parseInt(
      (currentUser.passwordChangedAt.getTime() / 1000).toString(),
      10,
    );
    if (passChangedTimestamp > decoded.iat) {
      next(
        new ApiError(
          "User recently changed password! Please login again..",
          401,
        ),
      );
      return;
    }
  }

  req.user = currentUser as unknown as AuthenticatedUser;
  next();
});

// @desc      Authorization - check if user has required role
// @route     Used as middleware for role-based routes
// @access    Private
export const allowedTo = (...roles: string[]): RequestHandler =>
  asyncHandler(async (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      next(new ApiError("You are not allowed to perform this action", 403));
      return;
    }
    next();
  });

// @desc      Forgot password
// @route     POST /api/v1/auth/forgotPassword
// @access    Public
export const forgotPassword: RequestHandler = asyncHandler(
  async (req, res, next) => {
    const { email } = req.body;
    const user = await User.findOne({ email, isDeleted: false });

    if (!user) {
      next(
        new ApiError(`There is no user with this email address ${email}`, 404),
      );
      return;
    }

    // Generate 6-digit random reset code
    const resetCode = crypto.randomInt(100000, 1000000).toString();

    // Hash reset code before saving to database (Security)
    const hashedResetCode = crypto
      .createHash("sha256")
      .update(resetCode)
      .digest("hex");

    // Save hashed reset code and expiration time to database
    user.passwordResetCode = hashedResetCode;
    user.passwordResetExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
    user.resetCodeVerified = false;
    await user.save();

    // Send reset code via email
    const message = `Forgot your password? Submit this reset password code : ${resetCode}\n If you didn't forgot your password, please ignore this email!`;

    try {
      await sendEmail({
        email: user.email,
        subject: "Your Password Reset Code (valid for 10 min)",
        message,
      });

      res.status(200).json({
        status: "Success",
        message: "Reset code sent to your email",
      });
    } catch (error) {
      console.error("Error sending password reset email:", error);
      user.passwordResetCode = undefined;
      user.passwordResetExpires = undefined;
      await user.save({ validateBeforeSave: false });

      next(
        new ApiError(
          "There was an error sending the email. Try again later!",
          500,
        ),
      );
      return;
    }
  },
);

// @desc      Verify password reset code
// @route     POST /api/v1/auth/verifyResetCode
// @access    Public
export const verifyPasswordResetCode: RequestHandler<
  Record<string, string>,
  unknown,
  VerifyResetCodeRequest
> = asyncHandler(async (req, res, next) => {
  // Hash the provided reset code to match with database
  const hashedResetCode = crypto
    .createHash("sha256")
    .update(req.body.resetCode)
    .digest("hex");

  // Find user with valid reset code that hasn't expired
  const resetToken = crypto.randomBytes(32).toString("hex");
  const user = await User.findOneAndUpdate(
    {
      email: req.body.email,
      isDeleted: false,
      passwordResetCode: hashedResetCode,
      passwordResetExpires: { $gt: Date.now() },
      resetCodeVerified: false,
    },
    {
      $set: {
        passwordResetCode: crypto
          .createHash("sha256")
          .update(resetToken)
          .digest("hex"),
        resetCodeVerified: true,
      },
    },
    { new: true },
  );

  if (!user) {
    next(new ApiError("Reset code is invalid or has expired", 400));
    return;
  }

  res.status(200).json({
    status: "Success",
    resetToken,
  });
});

// @desc      Reset password
// @route     POST /api/v1/auth/resetPassword
// @access    Public
export const resetPassword: RequestHandler<
  Record<string, string>,
  unknown,
  ResetPasswordRequest
> = asyncHandler(async (req, res, next) => {
  // Consume the proof and update the password together, so parallel requests
  // cannot reuse the same reset token. Query updates do not run save hooks.
  const password = await bcrypt.hash(req.body.newPassword, 12);
  const user = await User.findOneAndUpdate(
    {
      email: req.body.email,
      isDeleted: false,
      passwordResetCode: crypto
        .createHash("sha256")
        .update(req.body.resetToken)
        .digest("hex"),
      passwordResetExpires: { $gt: Date.now() },
      resetCodeVerified: true,
    },
    {
      $set: { password, passwordChangedAt: new Date() },
      $unset: {
        passwordResetCode: "",
        passwordResetExpires: "",
        resetCodeVerified: "",
      },
    },
    { new: true },
  );

  if (!user) {
    next(new ApiError("Reset token is invalid or has expired", 400));
    return;
  }

  // Generate new token after password reset
  const token = signToken(user._id);

  res.status(200).json({ token });
});
