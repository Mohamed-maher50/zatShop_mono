import type { TFunction } from "i18next";
import type { Types } from "mongoose";

import type { Locale } from "../i18n/index.js";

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
      locale: Locale;
      t: TFunction;
      user?: AuthenticatedUser;
    }
  }
}

export {};
