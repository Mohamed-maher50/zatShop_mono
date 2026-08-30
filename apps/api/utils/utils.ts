import type { Types } from "mongoose";
import ApiError from "./apiError.js";
import type { Request } from "express";
export const getAuthenticatedUserId = (req: Request): Types.ObjectId => {
  const userId = req.user?._id;
  if (!userId) throw new ApiError("Authentication required", 401);
  return userId;
};

export const notFoundApiError = (msg: string, status: number) => () =>
  new ApiError(msg, status);
