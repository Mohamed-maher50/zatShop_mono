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
import { validate } from "../middlewares/requestValidation.js";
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
  validate({ body: userPasswordChangeSchema }),
  ensureLoggedUserCurrentPassword,
  updateLoggedUserPassword,
);

router.put(
  "/updateMe",
  authController.auth,
  validate({ body: updateLoggedUserSchema }),
  setUserSlug,
  ensureLoggedUserEmailAvailable,
  updateLoggedUserData,
);

router.get(
  "/getMe",
  authController.auth,
  getLoggedUserData,
  validate({ params: userParamsSchema }),
  executeDeletedMiddleware,
  getUser,
);

router.delete("/deleteMe", authController.auth, deleteLoggedUser);

router.put(
  "/change-password/:id",
  authController.auth,
  authController.allowedTo("admin"),
  validate({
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
    validate({ body: createUserSchema }),
    setUserSlug,
    ensureNewUserEmailAvailable,
    createUser,
  );

router
  .route("/:id")
  .get(
    authController.auth,
    authController.allowedTo("admin"),
    validate({ params: userParamsSchema }),
    getUser,
  )
  .put(
    authController.auth,
    authController.allowedTo("admin"),
    validate({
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
    validate({ params: userParamsSchema }),
    deleteUser,
  );

export default router;
