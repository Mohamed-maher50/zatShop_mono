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
  signupSchema,
} from "@repo/zod";
import {
  resetPasswordRequestSchema,
  verifyResetCodeRequestSchema,
} from "../schemas/authRequest.schema.js";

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
  validate({ body: verifyResetCodeRequestSchema }),
  verifyPasswordResetCode,
);
router.put(
  "/resetPassword",
  validate({ body: resetPasswordRequestSchema }),
  resetPassword,
);

export default router;
