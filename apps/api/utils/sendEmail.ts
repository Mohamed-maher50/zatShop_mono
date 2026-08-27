import nodemailer from "nodemailer";

import { getEmailPort, getRequiredEnv } from "../config/env.js";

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
  const transporter = nodemailer.createTransport({
    auth: {
      pass: getRequiredEnv("EMAIL_PASSWORD"),
      user: getRequiredEnv("EMAIL_USERNAME"),
    },
    host: getRequiredEnv("EMAIL_HOST"),
    port: getEmailPort(),
    requireTLS: true,
    secure: true,
  });

  await transporter.sendMail({
    from: "E-shop App <boghdady107@gmail.com>",
    subject,
    text: message,
    to: email,
  });
};

export default sendEmail;
