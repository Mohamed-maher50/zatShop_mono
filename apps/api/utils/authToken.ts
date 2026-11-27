import jwt from "jsonwebtoken";
import type { Types } from "mongoose";

import { getJwtConfig } from "../config/env.js";

export function signAuthToken(userId: Types.ObjectId): string {
  const config = getJwtConfig();
  // JWT iat has second precision; issuedAt also revokes tokens from earlier
  // in the same second as a password change.
  return jwt.sign({ id: userId, issuedAt: Date.now() }, config.secret, {
    algorithm: "HS256",
    expiresIn: config.expiresIn as jwt.SignOptions["expiresIn"],
  });
}
