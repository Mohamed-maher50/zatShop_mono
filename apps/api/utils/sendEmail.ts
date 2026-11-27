import nodemailer from "nodemailer";

import { getEmailPort, getEmailSender, getRequiredEnv } from "../config/env.js";
import type { EmailTemplate } from "./email/templates.js";
import { renderEmail } from "./email/templates.js";

export interface EmailOptions {
  email: string;
  template: EmailTemplate;
}

export const sendEmail = async (options: EmailOptions): Promise<void> => {
  const rendered = renderEmail(options.template);
  const port = getEmailPort();
  const sender = getEmailSender();
  const transporter = nodemailer.createTransport({
    auth: {
      pass: getRequiredEnv("EMAIL_PASSWORD"),
      user: getRequiredEnv("EMAIL_USERNAME"),
    },
    host: getRequiredEnv("EMAIL_HOST"),
    port,
    requireTLS: true,
    secure: port === 465,
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 30_000,
  });

  await transporter.sendMail({
    from: sender,
    subject: rendered.subject,
    text: rendered.text,
    html: rendered.html,
    to: options.email,
  });
};

export default sendEmail;
