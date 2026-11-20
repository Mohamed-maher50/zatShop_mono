import express from "express";

import * as authController from "../controllers/authController.js";
import { validate } from "../middlewares/requestValidation.js";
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
  getContactSubjects,
  getContacts,
  updateContact,
} from "../controllers/ContactsController.js";
import { executeDeletedMiddleware } from "../middlewares/softDeleteMiddleware.js";
const router = express.Router();

router.get("/subjects", getContactSubjects);

router.route("/").post(validate({ body: createContactSchema }), createContact);

router.use(authController.auth, authController.allowedTo("admin", "manager"));

router.route("/").get(executeDeletedMiddleware, getContacts);

router
  .route("/:id")
  .get(validate({ params: contactParamsSchema }), getContact)
  .put(
    validate({
      body: updateContactSchema,
      params: contactParamsSchema,
    }),
    updateContact,
  )
  .delete(validate({ params: contactParamsSchema }), deleteContact);

router.patch(
  "/:id/toggle-status",
  authController.allowedTo("admin", "manager"),
  validate({
    body: contactStatusSchema,
    params: contactParamsSchema,
  }),
  updateContact,
);
export default router;
