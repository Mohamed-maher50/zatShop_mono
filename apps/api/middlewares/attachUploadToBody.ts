import type { RequestHandler } from "express";

/**
 * Makes Multer's single uploaded file available to body validation without
 * changing the shared request schemas or the controller's `req.file` contract.
 */
export const attachSingleUploadToBody: RequestHandler = (req, _res, next) => {
  req.body = { ...(req.body ?? {}), uploadedFile: req.file };
  next();
};
