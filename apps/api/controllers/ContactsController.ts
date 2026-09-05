import { ContactModel } from "../models/ContactModel.js";
import * as factory from "./handlersFactory.js";

// @desc      Create contact
// @route     POST /api/v1/contacts
// @access    Public
export const createContact = factory.createOne(ContactModel);

// @desc      Get all contacts
// @route     GET /api/v1/contacts
// @access    Private (admin, manager)
export const getContacts = factory.getAll(ContactModel);

// @desc      Get contact by ID
// @route     GET /api/v1/contacts/:id
// @access    Private (admin, manager)
export const getContact = factory.getOne(ContactModel);

// @desc      Delete contact
// @route     DELETE /api/v1/contacts/:id
// @access    Private (admin, manager)
export const deleteContact = factory.softDeleteOne(ContactModel);

// @desc      Update contact
// @route     PATCH /api/v1/contacts/:id
// @access    Private (admin, manager)
export const updateContact = factory.updateOne(ContactModel);
