import type { Types } from "mongoose";

export interface AuthenticatedUser {
  _id: Types.ObjectId;
  email: string;
  id: string;
  role: string;
}

declare global {
  namespace Express {
    interface Request {
      filterObject?: Record<string, unknown>;
      user?: AuthenticatedUser;
    }
  }
}

export {};
