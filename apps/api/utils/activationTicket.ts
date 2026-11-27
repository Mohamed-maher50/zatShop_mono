import crypto from "node:crypto";
import jwt from "jsonwebtoken";
import { getJwtConfig } from "../config/env.js";

const audience = "account-activation";

export function issueActivationTicket(
  userId: string,
  passwordHash: string,
): string {
  return jwt.sign(
    {
      registrationId: userId,
      passwordProof: crypto
        .createHash("sha256")
        .update(passwordHash)
        .digest("hex"),
    },
    getJwtConfig().secret,
    { audience, expiresIn: "30m", algorithm: "HS256" },
  );
}

export function verifyActivationTicket(
  token: string,
  userId: string,
  passwordHash: string,
): boolean {
  try {
    const payload = jwt.verify(token, getJwtConfig().secret, {
      audience,
      algorithms: ["HS256"],
    });
    return (
      typeof payload !== "string" &&
      payload.registrationId === userId &&
      payload.passwordProof ===
        crypto.createHash("sha256").update(passwordHash).digest("hex")
    );
  } catch {
    return false;
  }
}
