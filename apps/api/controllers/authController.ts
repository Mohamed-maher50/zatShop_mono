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
import { generatePasswordResetCode } from "../utils/passwordResetCode.js";
import { signAuthToken } from "../utils/authToken.js";
import { issueAccountActivation } from "../utils/accountActivation.js";
import { resolveLocale } from "@repo/i18n";
import { sendConfirmationEmail } from "../utils/email/confirmation.js";

import {
  issueActivationTicket,
  verifyActivationTicket,
} from "../utils/activationTicket.js";

const googleClient = new OAuth2Client(getGoogleClientId());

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
  let ticket;
  try {
    ticket = await googleClient.verifyIdToken({
      idToken: id_token,
      audience: getGoogleClientId(),
    });
  } catch {
    throw new ApiError("Invalid Google ID token", 401);
  }
  const payload = ticket.getPayload();
  if (!payload?.sub || !payload.email || payload.email_verified !== true)
    throw new ApiError("A verified Google email is required", 401);

  let user = await User.findOne({ googleSub: payload.sub }).select(
    "+googleSub +isDeleted",
  );
  if (!user) {
    user = await User.findOne({ email: payload.email.toLowerCase() }).select(
      "+googleSub +isDeleted",
    );
    if (user) {
      if (user.isDeleted) throw new ApiError("Account is unavailable", 401);
      const googleOwnsEmail =
        payload.email.toLowerCase().endsWith("@gmail.com") ||
        Boolean(payload.hd);
      if (user.googleSub || !googleOwnsEmail)
        throw new ApiError(
          "Google account cannot be linked automatically",
          403,
        );
      // Atomic binding prevents simultaneous subjects from overwriting a link.
      user = await User.findOneAndUpdate(
        {
          _id: user._id,
          googleSub: { $exists: false },
          isDeleted: { $ne: true },
        },
        {
          $set: {
            googleSub: payload.sub,
            emailVerifiedAt: new Date(),
            emailVerificationRequired: false,
          },
          $unset: user.emailVerificationRequired
            ? {
                password: "",
                emailVerificationCode: "",
                emailVerificationExpires: "",
              }
            : { emailVerificationCode: "", emailVerificationExpires: "" },
        },
        { returnDocument: "after" },
      ).select("+isDeleted");
      if (!user)
        throw new ApiError(
          "Google account cannot be linked automatically",
          403,
        );
    }
  }
  if (!user) {
    user = await User.create({
      googleSub: payload.sub,
      emailVerifiedAt: new Date(),
      email: payload.email,
      role: "user",
      name: payload.name,
      image: payload.picture,
    });
  }
  if (user.isDeleted) throw new ApiError("Account is unavailable", 401);
  if (!user.emailVerifiedAt) {
    user.emailVerifiedAt = new Date();
    user.emailVerificationRequired = false;
    user.emailVerificationCode = undefined;
    user.emailVerificationExpires = undefined;
    await user.save();
  }
  const token = signAuthToken(user._id);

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
    emailVerificationRequired: true,
  });

  const emailSent = await issueAccountActivation(
    user.email,
    resolveLocale(req.language),
  );
  res.status(201).json({
    status: "Success",
    verificationRequired: true,
    emailSent,
    activationToken: issueActivationTicket(user.id, user.password!),
  });
});

export const activateAccount: RequestHandler = asyncHandler(
  async (req, res) => {
    const hash = crypto
      .createHash("sha256")
      .update(req.body.verificationCode)
      .digest("hex");
    const filter = {
      email: req.body.email,
      emailVerificationRequired: true,
      isDeleted: { $ne: true },
      emailVerificationCode: hash,
      emailVerificationExpires: { $gt: Date.now() },
    };
    const candidate = await User.findOne(filter).select("+password");
    if (
      !candidate?.password ||
      !verifyActivationTicket(
        req.body.activationToken,
        candidate.id,
        candidate.password,
      )
    )
      throw new ApiError("Invalid or expired activation details", 400);
    const user = await User.findOneAndUpdate(
      {
        _id: candidate._id,
        email: req.body.email,
        password: candidate.password,
        emailVerificationRequired: true,
        isDeleted: { $ne: true },
        emailVerificationCode: hash,
        emailVerificationExpires: { $gt: Date.now() },
      },
      {
        $set: { emailVerifiedAt: new Date(), emailVerificationRequired: false },
        $unset: { emailVerificationCode: "", emailVerificationExpires: "" },
      },
      { returnDocument: "after" },
    );
    if (!user) throw new ApiError("Invalid or expired activation details", 400);
    const token = signAuthToken(user._id);
    await sendConfirmationEmail(user.email, {
      type: "account_activated",
      locale: resolveLocale(req.language),
    });
    res.status(200).json({ data: user, token });
  },
);

export const resendActivation: RequestHandler = asyncHandler(
  async (req, res) => {
    await issueAccountActivation(req.body.email, resolveLocale(req.language));
    res.status(200).json({
      status: "Success",
      message:
        "If the account is pending, an activation email has been requested",
    });
  },
);

// @desc      Login
// @route     POST /api/v1/auth/login
// @access    Public
export const login: RequestHandler = asyncHandler(async (req, res, next) => {
  const user = await User.findOne({ email: req.body.email }).select(
    "+password +isDeleted",
  );

  let isCorrectPassword = false;
  if (user && !user.isDeleted && user.password) {
    isCorrectPassword = await bcrypt.compare(req.body.password, user.password);
  }

  if (!user || !isCorrectPassword) {
    next(new ApiError("Incorrect email or password", 401));
    return;
  }

  if (user.emailVerificationRequired && !user.emailVerifiedAt) {
    res.status(403).json({
      status: "fail",
      code: "EMAIL_NOT_VERIFIED",
      activationToken: issueActivationTicket(user.id, user.password!),
      message: "Verify your email before signing in",
    });
    return;
  }

  const token = signAuthToken(user._id);
  res.status(200).json({ data: user, token });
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

  let decoded;
  try {
    decoded = jwt.verify(token, getJwtConfig().secret, {
      algorithms: ["HS256"],
    });
  } catch {
    throw new ApiError("Invalid authentication token", 401);
  }
  if (typeof decoded === "string" || typeof decoded.id !== "string")
    throw new ApiError("Invalid authentication token", 401);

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

  if (currentUser.emailVerificationRequired && !currentUser.emailVerifiedAt)
    throw new ApiError("Verify your email before signing in", 403);

  // Check if user changed password after token was issued
  if (currentUser.passwordChangedAt) {
    const issuedAt =
      typeof decoded.issuedAt === "number"
        ? decoded.issuedAt
        : (decoded.iat ?? 0) * 1000;
    if (currentUser.passwordChangedAt.getTime() > issuedAt) {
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
  async (req, res, _next) => {
    const { email } = req.body;
    const user = await User.findOne({ email, isDeleted: { $ne: true } });

    const acknowledge = () =>
      res.status(200).json({
        status: "Success",
        message: "If the account is available, a reset code has been sent",
      });

    if (!user) {
      acknowledge();
      return;
    }

    // Generate 6-digit random reset code
    const resetCode = generatePasswordResetCode();

    // Hash reset code before saving to database (Security)
    const hashedResetCode = crypto
      .createHash("sha256")
      .update(resetCode)
      .digest("hex");

    // Save hashed reset code and expiration time to database
    user.passwordResetCode = hashedResetCode;
    user.passwordResetExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
    await user.save();

    // Send reset code via email
    try {
      await sendEmail({
        email: user.email,
        template: {
          type: "password_reset",
          code: resetCode,
          expiresInMinutes: 10,
          locale: resolveLocale(req.language),
        },
      });

      acknowledge();
    } catch {
      console.error("Password reset email delivery failed");
      user.passwordResetCode = undefined;
      user.passwordResetExpires = undefined;
      await user.save({ validateBeforeSave: false });

      acknowledge();
    }
  },
);

// @desc      Verify password reset code
// @route     POST /api/v1/auth/verifyResetCode
// @access    Public
export const verifyPasswordResetCode: RequestHandler = asyncHandler(
  async (req, res, next) => {
    // Hash the provided reset code to match with database
    const hashedResetCode = crypto
      .createHash("sha256")
      .update(req.body.resetCode)
      .digest("hex");

    // Find user with valid reset code that hasn't expired
    const user = await User.findOne({
      email: req.body.email,
      isDeleted: { $ne: true },
      passwordResetCode: hashedResetCode,
      passwordResetExpires: { $gt: Date.now() },
    });

    if (!user) {
      next(new ApiError("Reset code is invalid or has expired", 400));
      return;
    }

    res.status(200).json({
      status: "Success",
    });
  },
);

// @desc      Reset password
// @route     POST /api/v1/auth/resetPassword
// @access    Public
export const resetPassword: RequestHandler = asyncHandler(
  async (req, res, next) => {
    const hashedResetCode = crypto
      .createHash("sha256")
      .update(req.body.resetCode)
      .digest("hex");
    const password = await bcrypt.hash(req.body.newPassword, 12);
    const user = await User.findOneAndUpdate(
      {
        email: req.body.email,
        isDeleted: { $ne: true },
        passwordResetCode: hashedResetCode,
        passwordResetExpires: { $gt: Date.now() },
      },
      {
        $set: {
          password,
          passwordChangedAt: new Date(),
          emailVerifiedAt: new Date(),
          emailVerificationRequired: false,
        },
        $unset: {
          passwordResetCode: "",
          passwordResetExpires: "",
          emailVerificationCode: "",
          emailVerificationExpires: "",
        },
      },
      { returnDocument: "after" },
    );

    if (!user) {
      next(new ApiError("Reset code is invalid or has expired", 400));
      return;
    }

    // Generate new token after password reset
    const token = signAuthToken(user._id);

    await sendConfirmationEmail(user.email, {
      type: "password_changed",
      locale: resolveLocale(req.language),
    });
    res.status(200).json({ token });
  },
);
