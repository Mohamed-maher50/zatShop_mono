import express from "express";

import * as authController from "../controllers/authController.js";
import { zodValidatorMiddleware } from "../middlewares/zodValidatorMiddleware.js";
import {
  createContactRequestSchema,
  deleteContactRequestSchema,
  toggleContactStatusRequestSchema,
  updateContactRequestSchema,
} from "@repo/zod";
import {
  createContact,
  deleteContact,
  getContact,
  getContacts,
  updateContact,
} from "../controllers/ContactsController.js";
import { executeDeletedMiddleware } from "../middlewares/softDeleteMiddleware.js";
const router = express.Router();

router
  .route("/")
  .post(zodValidatorMiddleware(createContactRequestSchema), createContact);

router.use(authController.auth, authController.allowedTo("admin", "manager"));

router.route("/").get(executeDeletedMiddleware, getContacts);

router
  .route("/:id")
  .get(zodValidatorMiddleware(deleteContactRequestSchema), getContact)
  .put(zodValidatorMiddleware(updateContactRequestSchema), updateContact)
  .delete(zodValidatorMiddleware(deleteContactRequestSchema), deleteContact);

router.patch(
  "/:id/toggle-status", authController.allowedTo("admin", "manager"),
  zodValidatorMiddleware(toggleContactStatusRequestSchema),
  updateContact,
);
export default router;
