import type { RequestHandler } from "express";
import type { CustomValidator, ValidationChain } from "express-validator";
import type { AuthenticatedUser } from "../../types/express.js";

import bcrypt from "bcryptjs";
import { body, check } from "express-validator";
import slugify from "slugify";

import { validatorMiddleware } from "../../middlewares/validatorMiddleware.js";
import User from "../../models/userModel.js";

type ValidatorChain = Array<RequestHandler | ValidationChain>;

interface ValidatorRequest {
  body?: Record<string, unknown>;
  params?: Record<string, string>;
  user?: AuthenticatedUser;
}

const PASSWORD_SALT_ROUNDS = 12;

const rejectValidation = (message: string): Promise<never> =>
  Promise.reject(new Error(message));

const mutableBody = (request: ValidatorRequest): Record<string, unknown> => {
  const { body: requestBody } = request;

  if (
    !requestBody ||
    typeof requestBody !== "object" ||
    Array.isArray(requestBody)
  ) {
    throw new Error("Invalid request body");
  }

  return requestBody;
};

const routeParameter = (request: ValidatorRequest, name: string): string => {
  const value = request.params?.[name];

  if (!value) {
    throw new Error(`Invalid ${name} parameter`);
  }

  return value;
};

const requireUser = (request: ValidatorRequest): AuthenticatedUser => {
  if (!request.user) {
    throw new Error("You are not logged in. Please login to get access");
  }

  return request.user;
};

const requestFromValidator = (request: unknown): ValidatorRequest =>
  request as ValidatorRequest;

const setSlugFromValue: CustomValidator = (value, { req }) => {
  const requestBody = mutableBody(requestFromValidator(req));
  requestBody.slug = slugify(String(value));

  return true;
};

const rejectExistingEmail: CustomValidator = async (value) => {
  const user = await User.findOne({ email: value });

  if (user) {
    return rejectValidation("E-mail already in use");
  }

  return true;
};

const validateAndHashPassword: CustomValidator = async (value, { req }) => {
  const requestBody = mutableBody(requestFromValidator(req));
  requestBody.password = await bcrypt.hash(String(value), PASSWORD_SALT_ROUNDS);

  if (value !== requestBody.passwordConfirm) {
    throw new Error("Password confirmation is incorrect");
  }

  return true;
};

const hashPassword: CustomValidator = async (value, { req }) => {
  const requestBody = mutableBody(requestFromValidator(req));
  requestBody.password = await bcrypt.hash(String(value), PASSWORD_SALT_ROUNDS);

  return true;
};

const stringBodyValue = (
  requestBody: Record<string, unknown>,
  name: string,
): string => {
  const value = requestBody[name];

  return typeof value === "string" ? value : String(value ?? "");
};

const verifyCurrentPassword = async (
  userId: unknown,
  requestBody: Record<string, unknown>,
): Promise<boolean> => {
  const user = await User.findById(userId).select("+password");
  const password = user?.password;

  if (typeof password !== "string") {
    return false;
  }

  return bcrypt.compare(
    stringBodyValue(requestBody, "currentPassword"),
    password,
  );
};

const validatePasswordConfirmation = (
  value: unknown,
  requestBody: Record<string, unknown>,
): void => {
  if (value !== requestBody.passwordConfirm) {
    throw new Error("Password confirmation is incorrect");
  }
};

const validateParamUserPasswordChange: CustomValidator = async (
  value,
  { req },
) => {
  const request = requestFromValidator(req);
  const requestBody = mutableBody(request);
  const isCorrectPassword = await verifyCurrentPassword(
    routeParameter(request, "id"),
    requestBody,
  );

  if (!isCorrectPassword) {
    throw new Error("Incorrect current password");
  }

  validatePasswordConfirmation(value, requestBody);

  return true;
};

const validateLoggedUserPasswordChange: CustomValidator = async (
  value,
  { req },
) => {
  const request = requestFromValidator(req);
  const requestBody = mutableBody(request);
  const user = requireUser(request);
  const isCorrectPassword = await verifyCurrentPassword(user._id, requestBody);

  if (!isCorrectPassword) {
    throw new Error("Incorrect current password");
  }

  validatePasswordConfirmation(value, requestBody);

  return true;
};

// Create User Validator
export const createUserValidator: ValidatorChain = [
  check("name")
    .isLength({ min: 3 })
    .withMessage("must be at least 3 chars")
    .notEmpty()
    .withMessage("name required field")
    .custom(setSlugFromValue),
  check("email")
    .notEmpty()
    .withMessage("Email required field")
    .isEmail()
    .withMessage("Invalid email format")
    .custom(rejectExistingEmail),
  check("password")
    .notEmpty()
    .withMessage("Password required")
    .isLength({ min: 6 })
    .withMessage("must be at least 6 chars")
    .custom(validateAndHashPassword),
  check("passwordConfirm")
    .notEmpty()
    .withMessage("passwordConfirm is required field"),
  check("phone")
    .optional()
    .isMobilePhone("ar-EG")
    .withMessage("accept only egypt phone numbers"),
  validatorMiddleware,
];

// Get User Validator
export const getUserValidator: ValidatorChain = [
  check("id").isMongoId().withMessage("Invalid ID format"),
  validatorMiddleware,
];

// Update User Validator
export const updateUserValidator: ValidatorChain = [
  check("id").isMongoId().withMessage("Invalid ID format"),
  body("name").optional().custom(setSlugFromValue),
  body("password").optional().custom(hashPassword),
  body("isDeleted").optional().isBoolean().default(false),
  validatorMiddleware,
];

// Delete User Validator
export const deleteUserValidator: ValidatorChain = [
  check("id").isMongoId().withMessage("Invalid ID format"),
  validatorMiddleware,
];

// Change User Password Validator
export const changeUserPasswordValidator: ValidatorChain = [
  check("id").isMongoId().withMessage("Invalid ID format"),
  check("currentPassword").notEmpty().withMessage("currentPassword required"),
  check("passwordConfirm").notEmpty().withMessage("passwordConfirm required"),
  check("password")
    .notEmpty()
    .withMessage("Password Required")
    .custom(validateParamUserPasswordChange),
  validatorMiddleware,
];

// Change Logged User Password Validator
export const changeLoggedUserPassValidator: ValidatorChain = [
  check("currentPassword").notEmpty().withMessage("currentPassword required"),
  check("passwordConfirm").notEmpty().withMessage("passwordConfirm required"),
  check("password")
    .notEmpty()
    .withMessage("Password Required")
    .custom(validateLoggedUserPasswordChange),
  validatorMiddleware,
];

// Update Logged User Validator
export const updateLoggedUserValidator: ValidatorChain = [
  body("name").optional().custom(setSlugFromValue),
  check("email")
    .optional()
    .isEmail()
    .withMessage("Invalid email format")
    .custom(rejectExistingEmail),
  check("phone")
    .optional()
    .isMobilePhone("ar-EG")
    .withMessage("accept only egypt phone numbers"),
  check("image")
    .isURL({
      host_whitelist: ["res.cloudinary.com"],
      protocols: ["https"],
    })
    .optional({ nullable: true }),
  validatorMiddleware,
];
