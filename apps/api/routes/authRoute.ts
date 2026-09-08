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
  forgotPasswordSchema,
  googleAuthenticationSchema,
  loginSchema,
  resetPasswordSchema,
  signupSchema,
  verifyResetCodeSchema,
} from "@repo/zod";

const router = express.Router();

router.post(
  "/google",
  zodValidatorMiddleware({ body: googleAuthenticationSchema }),
  google,
);
router.post(
  "/signup",
  zodValidatorMiddleware({ body: signupSchema }),
  setSignupSlug,
  ensureSignupEmailAvailable,
  signup,
);
router.post("/login", zodValidatorMiddleware({ body: loginSchema }), login);
router.post(
  "/forgotPasswords",
  zodValidatorMiddleware({ body: forgotPasswordSchema }),
  forgotPassword,
);
router.post(
  "/verifyResetCode",
  zodValidatorMiddleware({ body: verifyResetCodeSchema }),
  verifyPasswordResetCode,
);
router.put(
  "/resetPassword",
  zodValidatorMiddleware({ body: resetPasswordSchema }),
  resetPassword,
);

export default router;
