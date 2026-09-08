import express from "express";
import {
  createUser,
  deleteLoggedUser,
  deleteUser,
  ensureLoggedUserCurrentPassword,
  ensureLoggedUserEmailAvailable,
  ensureNewUserEmailAvailable,
  ensureTargetUserCurrentPassword,
  ensureUpdatedUserEmailAvailable,
  getLoggedUserData,
  getUser,
  getUsers,
  setUserSlug,
  updateLoggedUserData,
  updateLoggedUserPassword,
  updateUser,
  updateUserPassword,
} from "../controllers/userController.js";
import * as authController from "../controllers/authController.js";
import { executeDeletedMiddleware } from "../middlewares/softDeleteMiddleware.js";
import { zodValidatorMiddleware } from "../middlewares/zodValidatorMiddleware.js";
import {
  createUserSchema,
  updateLoggedUserSchema,
  updateUserSchema,
  userParamsSchema,
  userPasswordChangeSchema,
} from "@repo/zod";

const router = express.Router();

router.put(
  "/changeMyPassword",
  authController.auth,
  zodValidatorMiddleware({ body: userPasswordChangeSchema }),
  ensureLoggedUserCurrentPassword,
  updateLoggedUserPassword,
);

router.put(
  "/updateMe",
  authController.auth,
  zodValidatorMiddleware({ body: updateLoggedUserSchema }),
  setUserSlug,
  ensureLoggedUserEmailAvailable,
  updateLoggedUserData,
);

router.get(
  "/getMe",
  authController.auth,
  getLoggedUserData,
  zodValidatorMiddleware({ params: userParamsSchema }),
  executeDeletedMiddleware,
  getUser,
);

router.delete("/deleteMe", authController.auth, deleteLoggedUser);

router.put(
  "/change-password/:id",
  zodValidatorMiddleware({
    body: userPasswordChangeSchema,
    params: userParamsSchema,
  }),
  ensureTargetUserCurrentPassword,
  updateUserPassword,
);

router
  .route("/")
  .get(authController.auth, authController.allowedTo("admin"), getUsers)
  .post(
    authController.auth,
    authController.allowedTo("admin"),
    zodValidatorMiddleware({ body: createUserSchema }),
    setUserSlug,
    ensureNewUserEmailAvailable,
    createUser,
  );

router
  .route("/:id")
  .get(
    authController.auth,
    authController.allowedTo("admin"),
    zodValidatorMiddleware({ params: userParamsSchema }),
    getUser,
  )
  .put(
    authController.auth,
    authController.allowedTo("admin"),
    zodValidatorMiddleware({
      body: updateUserSchema,
      params: userParamsSchema,
    }),
    setUserSlug,
    ensureUpdatedUserEmailAvailable,
    updateUser,
  )
  .delete(
    authController.auth,
    authController.allowedTo("admin"),
    zodValidatorMiddleware({ params: userParamsSchema }),
    deleteUser,
  );

export default router;
