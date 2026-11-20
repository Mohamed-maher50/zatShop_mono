import { ContactModel } from "../models/ContactModel.js";
import * as factory from "./handlersFactory.js";
import { createContactSchema } from "@repo/zod";
import type { Request, Response } from "express";

export function getContactSubjects(_request: Request, response: Response) {
  response
    .status(200)
    .json({ data: createContactSchema.shape.subject.options });
}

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
