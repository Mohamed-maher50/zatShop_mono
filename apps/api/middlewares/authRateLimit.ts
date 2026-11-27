import { createHash } from "node:crypto";
import { isIP } from "node:net";
import type { RequestHandler } from "express";
import asyncHandler from "express-async-handler";

import { AuthAttempt } from "../models/authAttemptModel.js";
import { ApiError } from "../utils/apiError.js";

const minute = 60_000;
const policies = {
  login: { windowMs: 15 * minute, ip: 30, account: 10 },
  google: { windowMs: 15 * minute, ip: 30, account: 0 },
  signup: { windowMs: 60 * minute, ip: 10, account: 3 },
  forgot: { windowMs: 15 * minute, ip: 10, account: 3 },
  reset: { windowMs: 10 * minute, ip: 30, account: 5 },
  activation: { windowMs: 10 * minute, ip: 30, account: 5 },
  activationEmail: { windowMs: 15 * minute, ip: 10, account: 3 },
} as const;

function ipBucket(ip: string): string {
  if (ip.startsWith("::ffff:") && isIP(ip.slice(7)) === 4) return ip.slice(7);
  if (isIP(ip) !== 6) return ip;
  // One IPv6 /64 receives one budget, including equivalent compressed forms.
  const normalized = new URL(`http://[${ip}]`).hostname.slice(1, -1);
  const [left, right = ""] = normalized.split("::");
  const head = left ? left.split(":") : [];
  const tail = right ? right.split(":") : [];
  return (
    [...head, ...Array(8 - head.length - tail.length).fill("0"), ...tail]
      .slice(0, 4)
      .map((part) => part.padStart(4, "0"))
      .join(":") + "/64"
  );
}

export function authRateLimit(scope: keyof typeof policies): RequestHandler {
  const policy = policies[scope];
  return asyncHandler(async (req, res, next) => {
    await AuthAttempt.init();
    const now = Date.now();
    const windowStart = Math.floor(now / policy.windowMs) * policy.windowMs;
    const buckets: { kind: string; value: string; limit: number }[] = [
      {
        kind: "ip",
        value: ipBucket(req.ip ?? req.socket.remoteAddress ?? "unknown"),
        limit: policy.ip,
      },
    ];
    if (policy.account && typeof req.body.email === "string") {
      buckets.push({
        kind: "account",
        value: req.body.email.trim().toLowerCase(),
        limit: policy.account,
      });
    }
    for (const bucket of buckets) {
      const key = createHash("sha256")
        .update(`${scope}:${bucket.kind}:${bucket.value}`)
        .digest("hex");
      const filter = { key, windowStart };
      const update = {
        $inc: { attempts: 1 },
        $setOnInsert: { expiresAt: new Date(windowStart + policy.windowMs) },
      };
      let counter;
      try {
        counter = await AuthAttempt.findOneAndUpdate(filter, update, {
          upsert: true,
          returnDocument: "after",
        });
      } catch (error) {
        if (
          !(error instanceof Error) ||
          !("code" in error) ||
          error.code !== 11000
        )
          throw error;
        // Retry an overlapping first request against the winner's unique bucket.
        counter = await AuthAttempt.findOneAndUpdate(filter, update, {
          returnDocument: "after",
        });
      }
      if (!counter || counter.attempts > bucket.limit) {
        res.setHeader(
          "Retry-After",
          Math.max(1, Math.ceil((windowStart + policy.windowMs - now) / 1000)),
        );
        throw new ApiError(
          "Too many authentication attempts. Please try again later",
          429,
        );
      }
    }
    next();
  });
}
