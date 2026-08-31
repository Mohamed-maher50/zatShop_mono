import express from "express";
import {
  ensureSignupEmailAvailable,
  forgotPassword,
  google,
  login,
  resetPassword,
  setSignupSlug,
  signup,
  verifyPasswordResetCode,
} from "../controllers/authController.js";
import { zodValidatorMiddleware } from "../middlewares/zodValidatorMiddleware.js";
import {
  forgotPasswordRequestSchema,
  googleAuthenticationRequestSchema,
  loginRequestSchema,
  resetPasswordRequestSchema,
  signupRequestSchema,
  verifyResetCodeRequestSchema,
} from "@repo/zod";

const router = express.Router();

router.post(
  "/google",
  zodValidatorMiddleware(googleAuthenticationRequestSchema),
  google,
);
router.post(
  "/signup",
  zodValidatorMiddleware(signupRequestSchema),
  setSignupSlug,
  ensureSignupEmailAvailable,
  signup,
);
router.post("/login", zodValidatorMiddleware(loginRequestSchema), login);
router.post(
  "/forgotPasswords",
  zodValidatorMiddleware(forgotPasswordRequestSchema),
  forgotPassword,
);
router.post(
  "/verifyResetCode",
  zodValidatorMiddleware(verifyResetCodeRequestSchema),
  verifyPasswordResetCode,
);
router.put(
  "/resetPassword",
  zodValidatorMiddleware(resetPasswordRequestSchema),
  resetPassword,
);

export default router;
