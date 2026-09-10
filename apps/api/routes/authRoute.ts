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
import { validate } from "../middlewares/requestValidation.js";
import {
  forgotPasswordSchema,
  googleAuthenticationSchema,
  loginSchema,
  resetPasswordSchema,
  signupSchema,
  verifyResetCodeSchema,
} from "@repo/zod";

const router = express.Router();

router.post("/google", validate({ body: googleAuthenticationSchema }), google);
router.post(
  "/signup",
  validate({ body: signupSchema }),
  setSignupSlug,
  ensureSignupEmailAvailable,
  signup,
);
router.post("/login", validate({ body: loginSchema }), login);
router.post(
  "/forgotPasswords",
  validate({ body: forgotPasswordSchema }),
  forgotPassword,
);
router.post(
  "/verifyResetCode",
  validate({ body: verifyResetCodeSchema }),
  verifyPasswordResetCode,
);
router.put(
  "/resetPassword",
  validate({ body: resetPasswordSchema }),
  resetPassword,
);

export default router;
