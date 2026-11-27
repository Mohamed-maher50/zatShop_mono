import crypto from "node:crypto";

import User from "../models/userModel.js";
import { generatePasswordResetCode } from "./passwordResetCode.js";
import { sendEmail } from "./sendEmail.js";

export async function issueAccountActivation(email: string): Promise<boolean> {
  const code = generatePasswordResetCode();
  const hash = crypto.createHash("sha256").update(code).digest("hex");
  const user = await User.findOneAndUpdate(
    { email, emailVerificationRequired: true, isDeleted: { $ne: true } },
    {
      $set: {
        emailVerificationCode: hash,
        emailVerificationExpires: new Date(Date.now() + 10 * 60_000),
      },
    },
    { returnDocument: "after" },
  );
  if (!user) return false;
  try {
    await sendEmail({
      email: user.email,
      subject: "Activate your ZAT Shop account",
      message: `Your account activation code is ${code}. It expires in 10 minutes. If you did not create an account, ignore this email.`,
    });
    return true;
  } catch {
    console.error("Account activation email delivery failed");
    await User.updateOne(
      { _id: user._id, emailVerificationCode: hash },
      { $unset: { emailVerificationCode: "", emailVerificationExpires: "" } },
    );
    return false;
  }
}
