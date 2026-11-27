import express from "express";
import {
  activateAccount,
  resendActivation,
  ensureSignupEmailAvailable,
  forgotPassword,
  google,
  login,
  resetPassword,
  setSignupSlug,
  signup,
  verifyPasswordResetCode,
} from "../controllers/authController.js";
import { validate } from "../middlewares/requestValidation.js";
import { authRateLimit } from "../middlewares/authRateLimit.js";
import {
  accountActivationSchema,
  forgotPasswordSchema,
  googleAuthenticationSchema,
  loginSchema,
  resetPasswordSchema,
  signupSchema,
  verifyResetCodeSchema,
} from "@repo/zod";

const router = express.Router();

router.post(
  "/activate",
  validate({ body: accountActivationSchema }),
  authRateLimit("activation"),
  activateAccount,
);
router.post(
  "/resendActivation",
  validate({ body: forgotPasswordSchema }),
  authRateLimit("activationEmail"),
  resendActivation,
);

router.post(
  "/google",
  validate({ body: googleAuthenticationSchema }),
  authRateLimit("google"),
  google,
);
router.post(
  "/signup",
  validate({ body: signupSchema }),
  authRateLimit("signup"),
  setSignupSlug,
  ensureSignupEmailAvailable,
  signup,
);
router.post(
  "/login",
  validate({ body: loginSchema }),
  authRateLimit("login"),
  login,
);
router.post(
  "/forgotPasswords",
  validate({ body: forgotPasswordSchema }),
  authRateLimit("forgot"),
  forgotPassword,
);
router.post(
  "/verifyResetCode",
  validate({ body: verifyResetCodeSchema }),
  authRateLimit("reset"),
  verifyPasswordResetCode,
);
router.put(
  "/resetPassword",
  validate({ body: resetPasswordSchema }),
  authRateLimit("reset"),
  resetPassword,
);

export default router;
