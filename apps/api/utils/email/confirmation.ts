import type { ConfirmationEmail } from "./templates.js";
import { sendEmail } from "../sendEmail.js";

// A delivery outage must not undo an already committed account change.
export async function sendConfirmationEmail(
  email: string,
  template: ConfirmationEmail,
): Promise<void> {
  try {
    await sendEmail({ email, template });
  } catch {
    console.error("Account confirmation email delivery failed");
  }
}
