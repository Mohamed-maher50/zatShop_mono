import type { RequestHandler } from "express";

export const executeDeletedMiddleware: RequestHandler = (
  request,
  _response,
  next,
) => {
  request.filterObject = {
    isDeleted: {
      $ne: true,
    },
  };

  next();
};
