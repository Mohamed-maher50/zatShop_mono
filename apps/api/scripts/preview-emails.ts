import { mkdir, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import type { EmailTemplate } from "../utils/email/templates.js";
import { renderEmail } from "../utils/email/templates.js";

const outputDirectory = path.resolve(
  process.argv[2] ?? path.join(os.tmpdir(), "zathouse-email-previews"),
);
await mkdir(outputDirectory, { recursive: true });
const types = [
  "account_activation",
  "password_reset",
  "login_otp",
  "account_activated",
  "password_changed",
  "confirmation",
] as const;
for (const locale of ["en", "ar"] as const) {
  for (const type of types) {
    let template: EmailTemplate;
    if (type === "confirmation")
      template = {
        type,
        locale,
        title: locale === "ar" ? "طلبك مؤكّد." : "Your order is confirmed.",
        message:
          locale === "ar"
            ? "شكرًا لاختيارك Zat House. هذه تفاصيل طلبك."
            : "Thank you for choosing Zat House. Here are your order details.",
        details: [
          { label: locale === "ar" ? "رقم الطلب" : "Order", value: "ZH-1048" },
          { label: locale === "ar" ? "الإجمالي" : "Total", value: "EGP 1,250" },
        ],
        action: {
          label: locale === "ar" ? "تفاصيل الطلب" : "View order",
          url: "https://example.com/account/orders/ZH-1048",
        },
      };
    else if (type === "account_activated" || type === "password_changed")
      template = { type, locale };
    else template = { type, locale, code: "000123", expiresInMinutes: 10 };
    const email = renderEmail(template);
    await writeFile(
      path.join(outputDirectory, `${locale}-${type}.html`),
      email.html,
    );
    await writeFile(
      path.join(outputDirectory, `${locale}-${type}.txt`),
      email.text,
    );
  }
}
const options = types
  .map(
    (type) => `<option value="${type}">${type.replaceAll("_", " ")}</option>`,
  )
  .join("");
const index = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Zat House email collection</title><style>*{box-sizing:border-box}body{margin:0;background:#eae7e0;color:#24231f;font:14px Arial,sans-serif}header{padding:32px 5%;display:flex;align-items:center;justify-content:space-between;gap:20px;flex-wrap:wrap;border-bottom:1px solid #d9d5cd}h1{margin:0;font:32px Georgia,serif;letter-spacing:-1px}small{display:block;margin-top:8px;font:11px Arial;letter-spacing:2px;text-transform:uppercase;color:#6c665b}.controls{display:flex;gap:10px;flex-wrap:wrap}select,button{padding:10px;border:1px solid #c9c3b7;background:#f8f6f2;color:#24231f}main{padding:32px 12px;text-align:center}iframe{display:block;width:640px;max-width:100%;height:920px;border:0;margin:auto;background:#f4f2ed}</style><header><div><h1>Zat House</h1><small>A considered email collection · Preview data</small></div><div class="controls"><select id="template">${options}</select><select id="locale"><option value="en">English</option><option value="ar">العربية</option></select><button id="size">Mobile / desktop</button></div></header><main><iframe id="preview" title="Email preview" src="en-account_activation.html"></iframe></main><script>const frame=document.querySelector('#preview');function update(){frame.src=document.querySelector('#locale').value+'-'+document.querySelector('#template').value+'.html'}document.querySelectorAll('select').forEach(el=>el.addEventListener('change',update));document.querySelector('#size').onclick=()=>frame.style.width=frame.style.width==='375px'?'640px':'375px';frame.onload=()=>frame.style.height=frame.contentDocument.body.scrollHeight+'px';</script></html>`;
await writeFile(path.join(outputDirectory, "index.html"), index);
console.log(outputDirectory);
