import express from "express";

import * as authController from "../controllers/authController.js";
import { zodValidatorMiddleware } from "../middlewares/zodValidatorMiddleware.js";
import {
  contactParamsSchema,
  contactStatusSchema,
  createContactSchema,
  updateContactSchema,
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
  .post(zodValidatorMiddleware({ body: createContactSchema }), createContact);

router.use(authController.auth, authController.allowedTo("admin", "manager"));

router.route("/").get(executeDeletedMiddleware, getContacts);

router
  .route("/:id")
  .get(zodValidatorMiddleware({ params: contactParamsSchema }), getContact)
  .put(
    zodValidatorMiddleware({
      body: updateContactSchema,
      params: contactParamsSchema,
    }),
    updateContact,
  )
  .delete(
    zodValidatorMiddleware({ params: contactParamsSchema }),
    deleteContact,
  );

router.patch(
  "/:id/toggle-status",
  authController.allowedTo("admin", "manager"),
  zodValidatorMiddleware({
    body: contactStatusSchema,
    params: contactParamsSchema,
  }),
  updateContact,
);
export default router;
