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
  changeLoggedUserPasswordRequestSchema,
  changeUserPasswordRequestSchema,
  createUserRequestSchema,
  updateLoggedUserRequestSchema,
  updateUserRequestSchema,
  userParamsRequestSchema,
} from "@repo/zod";

const router = express.Router();

router.put(
  "/changeMyPassword",
  authController.auth,
  zodValidatorMiddleware(changeLoggedUserPasswordRequestSchema),
  ensureLoggedUserCurrentPassword,
  updateLoggedUserPassword,
);

router.put(
  "/updateMe",
  authController.auth,
  zodValidatorMiddleware(updateLoggedUserRequestSchema),
  setUserSlug,
  ensureLoggedUserEmailAvailable,
  updateLoggedUserData,
);

router.get(
  "/getMe",
  authController.auth,
  getLoggedUserData,
  zodValidatorMiddleware(userParamsRequestSchema),
  executeDeletedMiddleware,
  getUser,
);

router.delete("/deleteMe", authController.auth, deleteLoggedUser);

router.put(
  "/change-password/:id",
  zodValidatorMiddleware(changeUserPasswordRequestSchema),
  ensureTargetUserCurrentPassword,
  updateUserPassword,
);

router
  .route("/")
  .get(authController.auth, authController.allowedTo("admin"), getUsers)
  .post(
    authController.auth,
    authController.allowedTo("admin"),
    zodValidatorMiddleware(createUserRequestSchema),
    setUserSlug,
    ensureNewUserEmailAvailable,
    createUser,
  );

router
  .route("/:id")
  .get(
    authController.auth,
    authController.allowedTo("admin"),
    zodValidatorMiddleware(userParamsRequestSchema),
    getUser,
  )
  .put(
    authController.auth,
    authController.allowedTo("admin"),
    zodValidatorMiddleware(updateUserRequestSchema),
    setUserSlug,
    ensureUpdatedUserEmailAvailable,
    updateUser,
  )
  .delete(
    authController.auth,
    authController.allowedTo("admin"),
    zodValidatorMiddleware(userParamsRequestSchema),
    deleteUser,
  );

export default router;
