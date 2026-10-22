import express from "express";
import {
  addressParamsSchema,
  createAddressSchema,
  updateAddressSchema,
} from "@repo/zod";

import {
  addAddressToUser,
  removeAddress,
  myAddresses,
  updateAddress,
  getAddress,
} from "../controllers/addressController.js";

import * as authController from "../controllers/authController.js";
import { validate } from "../middlewares/requestValidation.js";

const router = express.Router();

router
  .route("/")
  .post(
    authController.auth,
    validate({ body: createAddressSchema }),
    addAddressToUser,
  )
  .get(authController.auth, myAddresses);

router
  .route("/:addressId")
  .get(
    authController.auth,
    validate({ params: addressParamsSchema }),
    getAddress,
  )
  .delete(
    authController.auth,
    validate({ params: addressParamsSchema }),
    removeAddress,
  )
  .put(
    authController.auth,
    validate({ body: updateAddressSchema, params: addressParamsSchema }),
    updateAddress,
  );

export default router;
