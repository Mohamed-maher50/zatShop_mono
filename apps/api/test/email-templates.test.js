import { afterEach, expect, jest, test } from "@jest/globals";
import nodemailer from "nodemailer";

import { renderEmail } from "../utils/email/templates.js";
import { sendEmail } from "../utils/sendEmail.js";
import { sendConfirmationEmail } from "../utils/email/confirmation.js";

afterEach(() => jest.restoreAllMocks());

test.each(["en", "ar"])(
  "OTP emails contain HTML and readable text in %s, with an isolated code",
  (locale) => {
    const email = renderEmail({
      type: "account_activation",
      code: "000123",
      locale,
    });
    expect(email.subject).toContain("Zat House");
    expect(email.subject).not.toContain("000123");
    expect(email.html).toContain(`lang="${locale}"`);
    expect(email.html).toContain(`dir="${locale === "ar" ? "rtl" : "ltr"}"`);
    expect(email.html).toContain('align="center" dir="ltr"');
    expect(email.html).toContain("000123");
    expect(email.text).toContain("000123");
    expect(email.text).not.toMatch(/<table|<html/);
    expect(email.html).not.toMatch(/<script|<img|@import/);
    expect(
      email.html.match(/<div style="display:none[^>]*>(.*?)<\/div>/s)[1],
    ).not.toContain("000123");
  },
);

test("each message has specific copy while using the same email layout", () => {
  for (const type of [
    "account_activation",
    "password_reset",
    "login_otp",
    "account_activated",
    "password_changed",
  ]) {
    const input =
      type.includes("activated") || type === "password_changed"
        ? { type, locale: "en" }
        : { type, locale: "en", code: "123456" };
    const email = renderEmail(input);
    expect(email.html).toContain("max-width:560px");
    expect(email.subject).toMatch(/^Zat House — /);
    if (!Object.hasOwn(input, "code"))
      expect(email.html).not.toContain("Your verification code");
  }
});

test("custom confirmations escape HTML and sanitize subject headers", () => {
  const email = renderEmail({
    type: "confirmation",
    locale: "en",
    title: "Confirmed\r\nBcc: <script>",
    message: '<img src=x onerror="alert(1)">',
    details: [{ label: "<label>", value: '<svg onload="alert(1)">' }],
    action: {
      label: "<Open>",
      url: "https://example.test/account?one=1&two=2",
    },
  });
  expect(email.subject).not.toMatch(/[\r\n]/);
  expect(email.html).not.toMatch(/<script>|<img src=x|<svg onload=/);
  expect(email.html).toContain("&lt;script&gt;");
  expect(email.html).toContain("&lt;label&gt;");
  expect(email.html).toContain("one=1&amp;two=2");
  expect(email.text).toContain("https://example.test/account?one=1&two=2");
});

test.each([
  "javascript:alert(1)",
  "data:text/html,unsafe",
  "https://user:password@example.test/account",
])("unsafe email action URL is rejected: %s", (url) => {
  expect(() =>
    renderEmail({ type: "account_activated", action: { label: "Open", url } }),
  ).toThrow();
});

test("malformed codes and invalid expiry cannot enter a template", () => {
  expect(() =>
    renderEmail({ type: "password_reset", code: "<html>" }),
  ).toThrow();
  expect(() =>
    renderEmail({
      type: "password_reset",
      code: "123456",
      expiresInMinutes: 0,
    }),
  ).toThrow();
});

test("SMTP receives the rendered HTML and text alternatives", async () => {
  process.env.EMAIL_HOST = "smtp.example.test";
  process.env.EMAIL_PORT = "465";
  process.env.EMAIL_USERNAME = "sender@example.test";
  process.env.EMAIL_PASSWORD = "test-only";
  process.env.EMAIL_FROM = "Zat House <sender@example.test>";
  const sendMail = jest.fn().mockResolvedValue({});
  jest.spyOn(nodemailer, "createTransport").mockReturnValue({ sendMail });
  await sendEmail({
    email: "recipient@example.test",
    template: { type: "password_reset", code: "123456", locale: "en" },
  });
  expect(sendMail).toHaveBeenCalledWith(
    expect.objectContaining({
      to: "recipient@example.test",
      subject: "Zat House — Reset your password",
      html: expect.stringContaining("123456"),
      text: expect.stringContaining("123456"),
    }),
  );
});

test("confirmation delivery failures do not undo successful account operations or log private errors", async () => {
  jest.spyOn(nodemailer, "createTransport").mockReturnValue({
    sendMail: jest.fn().mockRejectedValue(new Error("private SMTP details")),
  });
  const log = jest.spyOn(console, "error").mockImplementation(() => {});
  await expect(
    sendConfirmationEmail("recipient@example.test", {
      type: "account_activated",
    }),
  ).resolves.toBeUndefined();
  expect(log.mock.calls.flat().join(" ")).not.toContain("private SMTP details");
});
