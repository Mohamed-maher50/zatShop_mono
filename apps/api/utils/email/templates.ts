import type { Locale } from "@repo/i18n";
import { defaultLocale } from "@repo/i18n";
import { verificationCodeSchema } from "@repo/zod";

import ar from "../../locales/ar.json" with { type: "json" };
import en from "../../locales/en.json" with { type: "json" };

interface EmailAction {
  label: string;
  url: string;
}
interface EmailDetail {
  label: string;
  value: string;
}
interface EmailOptions {
  locale?: Locale;
  action?: EmailAction;
}
export type ConfirmationEmail = EmailOptions & {
  type: "account_activated" | "password_changed";
};
export type EmailTemplate =
  | ConfirmationEmail
  | (EmailOptions & {
      type: "account_activation" | "password_reset" | "login_otp";
      code: string;
      expiresInMinutes?: number;
    })
  | (EmailOptions & {
      type: "confirmation";
      title: string;
      message: string;
      details?: readonly EmailDetail[];
    });

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[character];
  });
}

export function renderEmail(template: EmailTemplate): {
  subject: string;
  text: string;
  html: string;
} {
  const locale = template.locale ?? defaultLocale;
  const copy = locale === "ar" ? ar.email : en.email;
  const rtl = locale === "ar";
  const direction = rtl ? "rtl" : "ltr";
  const align = rtl ? "right" : "left";
  const content =
    template.type === "confirmation"
      ? {
          subject: template.title,
          title: template.title,
          body: template.message,
          preheader: template.message,
          notice: "",
        }
      : copy[template.type];
  const subject = `Zat House — ${content.subject.replace(/[\r\n]+/g, " ").trim()}`;
  const text = ["Zat House", content.title, content.body];
  let codeMarkup = "";
  if ("code" in template) {
    const code = verificationCodeSchema.parse(template.code);
    const minutes = template.expiresInMinutes ?? 10;
    if (!Number.isSafeInteger(minutes) || minutes < 1)
      throw new Error("Email code expiry must be a positive number of minutes");
    const duration = new Intl.NumberFormat(locale, {
      style: "unit",
      unit: "minute",
      unitDisplay: "long",
    }).format(minutes);
    const expiry = copy.expiry.replace("{duration}", duration);
    text.push(`${copy.codeLabel}: ${code}`, expiry, copy.codeNotice);
    codeMarkup = `<tr><td class="content-pad" style="padding:30px 44px 0"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border:1px solid #e6e1d9;background:#f8f6f2"><tr><td align="center" style="padding:24px 12px 8px;font:12px Arial,Tahoma,sans-serif;color:#756e63">${escapeHtml(copy.codeLabel)}</td></tr><tr><td align="center" dir="ltr" style="direction:ltr;padding:0 8px 12px;font:34px 'Courier New',monospace;letter-spacing:8px;color:#24231f;white-space:nowrap">${code}</td></tr><tr><td align="center" style="padding:0 12px 22px;font:12px Arial,Tahoma,sans-serif;color:#756e63">${escapeHtml(expiry)}</td></tr></table></td></tr><tr><td class="content-pad" style="padding:14px 44px 0;font:12px/1.7 Arial,Tahoma,sans-serif;color:#756e63">${escapeHtml(copy.codeNotice)}</td></tr>`;
  }
  let detailsMarkup = "";
  if (template.type === "confirmation" && template.details?.length) {
    const rows = template.details
      .map((detail) => {
        text.push(`${detail.label}: ${detail.value}`);
        return `<tr><td style="padding:12px 0;border-bottom:1px solid #ece8e1;font:13px Arial,Tahoma,sans-serif;color:#756e63">${escapeHtml(detail.label)}</td><td align="${rtl ? "left" : "right"}" style="padding:12px 0;border-bottom:1px solid #ece8e1;font:13px Arial,Tahoma,sans-serif;color:#24231f">${escapeHtml(detail.value)}</td></tr>`;
      })
      .join("");
    detailsMarkup = `<tr><td class="content-pad" style="padding:24px 44px 0"><table role="presentation" dir="${direction}" width="100%" cellspacing="0" cellpadding="0">${rows}</table></td></tr>`;
  }
  let actionMarkup = "";
  if (template.action) {
    const url = new URL(template.action.url);
    if (
      !["http:", "https:"].includes(url.protocol) ||
      url.username ||
      url.password
    )
      throw new Error(
        "Email actions require an HTTP(S) URL without credentials",
      );
    text.push(`${template.action.label}: ${url.href}`);
    actionMarkup = `<tr><td class="content-pad" style="padding:30px 44px 0"><table role="presentation" cellspacing="0" cellpadding="0"><tr><td bgcolor="#24231f" style="background:#24231f;mso-padding-alt:14px 26px"><a href="${escapeHtml(url.href)}" style="display:inline-block;padding:14px 26px;background:#24231f;color:#ffffff;text-decoration:none;font:bold 13px Arial,Tahoma,sans-serif">${escapeHtml(template.action.label)}</a></td></tr></table></td></tr>`;
  }
  if (content.notice) text.push(content.notice);
  text.push(copy.footer, copy.automated);
  const body = escapeHtml(content.body).replace(/\r?\n/g, "<br>");
  const notice = content.notice
    ? `<tr><td class="content-pad" style="padding:28px 44px 0;font:12px/1.8 Arial,Tahoma,sans-serif;color:#756e63">${escapeHtml(content.notice)}</td></tr>`
    : "";
  const html = `<!doctype html>
<html lang="${locale}" dir="${direction}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light"><meta name="format-detection" content="telephone=no,address=no,email=no,date=no"><title>${escapeHtml(subject)}</title><style>@media only screen and (max-width:600px){.outer-pad{padding:24px 12px!important}.content-pad{padding-left:24px!important;padding-right:24px!important}.mail-title{font-size:28px!important}}</style></head>
<body style="margin:0;padding:0;width:100%;background:#f4f2ed;color:#24231f;-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%">
<div style="display:none!important;max-height:0;max-width:0;opacity:0;overflow:hidden;mso-hide:all">${escapeHtml(content.preheader)}</div>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" bgcolor="#f4f2ed" style="width:100%;background:#f4f2ed"><tr><td class="outer-pad" align="center" style="padding:48px 16px">
<!--[if mso]><table role="presentation" width="560" align="center"><tr><td><![endif]-->
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="width:100%;max-width:560px"><tr><td align="center" dir="ltr" style="direction:ltr;padding:0 0 30px;font:38px Georgia,'Times New Roman',serif;letter-spacing:-2px;color:#24231f">Zat House</td></tr>
<tr><td style="border:1px solid #e6e1d9;background:#ffffff"><table role="presentation" width="100%" dir="${direction}" cellspacing="0" cellpadding="0" style="direction:${direction};text-align:${align};background:#ffffff">
<tr><td class="content-pad" style="padding:40px 44px 0;font:11px Arial,Tahoma,sans-serif;letter-spacing:${rtl ? "0" : "1.6px"};color:#756e63">${escapeHtml(copy.eyebrow)}</td></tr>
<tr><td class="content-pad" style="padding:18px 44px 0"><h1 class="mail-title" style="margin:0;font:normal 32px/1.35 Georgia,'Times New Roman',serif;color:#24231f">${escapeHtml(content.title)}</h1></td></tr>
<tr><td class="content-pad" style="padding:18px 44px 0;font:14px/1.9 Arial,Tahoma,sans-serif;color:#5c574f">${body}</td></tr>
${codeMarkup}${detailsMarkup}${actionMarkup}${notice}
<tr><td class="content-pad" style="padding:32px 44px 0"><div style="height:1px;line-height:1px;background:#ece8e1">&nbsp;</div></td></tr>
<tr><td class="content-pad" style="padding:20px 44px 32px;font:12px/1.8 Arial,Tahoma,sans-serif;color:#756e63">${escapeHtml(copy.footer)}</td></tr></table></td></tr>
<tr><td align="center" style="padding:22px 16px 0;font:11px/1.8 Arial,Tahoma,sans-serif;color:#756e63">${escapeHtml(copy.automated)}</td></tr></table>
<!--[if mso]></td></tr></table><![endif]-->
</td></tr></table></body></html>`;
  return { subject, text: text.join("\n\n"), html };
}
