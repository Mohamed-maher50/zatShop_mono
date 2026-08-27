import type { RequestHandler } from "express";
import type { CustomValidator, ValidationChain } from "express-validator";

import { check } from "express-validator";
import slugify from "slugify";

import { validatorMiddleware } from "../../middlewares/validatorMiddleware.js";
import User from "../../models/userModel.js";

type ValidatorChain = Array<RequestHandler | ValidationChain>;

const rejectValidation = (message: string): Promise<never> =>
  Promise.reject(new Error(message));

const setSlugFromName: CustomValidator = (value, { req }) => {
  req.body.slug = slugify(String(value));
  return true;
};

const rejectExistingEmail: CustomValidator = async (value) => {
  const user = await User.findOne({ email: value });

  if (user) {
    return rejectValidation("E-mail already in use");
  }

  return true;
};

const validatePasswordConfirmation: CustomValidator = (value, { req }) => {
  if (value !== req.body.passwordConfirm) {
    throw new Error("Password confirmation is incorrect");
  }

  return true;
};

export const signupValidator: ValidatorChain = [
  check("name")
    .isLength({ min: 3 })
    .withMessage("must be at least 3 chars")
    .notEmpty()
    .withMessage("name required field")
    .custom(setSlugFromName),
  check("email")
    .notEmpty()
    .withMessage("Email required field")
    .isEmail()
    .withMessage("Invalid email formate")
    .custom(rejectExistingEmail),
  check("password")
    .notEmpty()
    .withMessage("Password required")
    .isLength({ min: 6 })
    .withMessage("must be at least 6 chars")
    .custom(validatePasswordConfirmation),
  check("passwordConfirm")
    .notEmpty()
    .withMessage("passwordConfirm is required field"),
  check("phone")
    .optional()
    .isMobilePhone("ar-EG")
    .withMessage("accept only egypt phone numbers"),
  validatorMiddleware,
];

export const loginValidator: ValidatorChain = [
  check("email")
    .notEmpty()
    .withMessage("Email required field")
    .isEmail()
    .withMessage("Invalid email formate"),
  check("password").notEmpty().withMessage("Password required"),
  validatorMiddleware,
];
