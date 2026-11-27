import nodemailer from "nodemailer";

import { getEmailPort, getEmailSender, getRequiredEnv } from "../config/env.js";

export interface EmailOptions {
  email: string;
  message: string;
  subject: string;
}

export const sendEmail = async ({
  email,
  message,
  subject,
}: EmailOptions): Promise<void> => {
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
    subject,
    text: message,
    to: email,
  });
};

export default sendEmail;
