import mongoose, { Schema } from "mongoose";

const authAttemptSchema = new Schema({
  key: { type: String, required: true },
  windowStart: { type: Number, required: true },
  attempts: { type: Number, required: true, default: 0 },
  expiresAt: { type: Date, required: true, expires: 0 },
});
authAttemptSchema.index({ key: 1, windowStart: 1 }, { unique: true });

export const AuthAttempt = mongoose.model("AuthAttempt", authAttemptSchema);
