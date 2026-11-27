# Zat House transactional emails

All account emails use the same warm neutral layout, typographic wordmark,
white content card, and concise Arabic or English copy. The renderer creates
HTML and plain-text alternatives together. No remote images, fonts, or tracking
assets are required.

## Message types

| Template             | Delivery trigger                                                                        |
| -------------------- | --------------------------------------------------------------------------------------- |
| `account_activation` | Signup and resend activation                                                            |
| `password_reset`     | Forgot-password request and resend                                                      |
| `account_activated`  | Successful account activation                                                           |
| `password_changed`   | Successful password recovery                                                            |
| `login_otp`          | Template available for a future OTP login flow; no login behavior added                 |
| `confirmation`       | Reusable title, message, optional details and action; order preview is sample data only |

Web auth requests send `Accept-Language` using the active site locale. API
handlers resolve that language before sending; the repository default is Arabic.
Each OTP is six digits, preserves leading zeroes, and is isolated left to right
inside either language. The current activation and reset flows expire in ten
minutes. Codes are omitted from subjects and hidden preheaders.

## Sending and rendering

Use `sendEmail({ email, template })` from `utils/sendEmail.ts`. Callers supply
message data rather than HTML. `renderEmail` in `utils/email/templates.ts` is a
pure renderer returning `{ subject, text, html }` for previews or other transports.

```ts
await sendEmail({
  email: recipient,
  template: {
    type: "account_activation",
    locale: "ar",
    code,
    expiresInMinutes: 10,
  },
});
```

The generic `confirmation` variant accepts `title`, `message`, optional
`details: [{ label, value }]`, and optional `action: { label, url }`. All dynamic
HTML values are escaped. Actions require an absolute HTTP(S) URL without
embedded credentials. Application callers remain responsible for choosing a
trusted destination. Subjects remove CR/LF characters.

Activation and password-change confirmations are sent after the account change
is committed. A delivery failure is logged without SMTP diagnostics and does not
turn the completed operation into a failed request. OTP issuance retains its
existing delivery-failure behavior.

## Local previews

Run from the API directory:

```sh
pnpm preview:emails
# Optional output directory:
pnpm preview:emails /absolute/path/to/previews
```

The command prints the output directory, defaults to the OS temporary directory,
and generates `index.html` plus six HTML and text examples for each language.
Open `index.html` to switch message type, language, and desktop/mobile width.
The preview code, order details, and `example.com` action are fake data and are
never sent by the preview command. Generated files stay outside the repository
unless an output directory inside it is explicitly selected.

## Verification and delivery

`pnpm test:auth` covers renderer safety, language, code formatting, HTML/text
transport options, and account delivery boundaries. Browser previews cover
Arabic/English at 320, 375 and 640 pixels. Rendering inside Gmail, Outlook and
other real mail clients still requires a provider-backed delivery check.

Configure `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_USERNAME`, `EMAIL_PASSWORD` and
`EMAIL_FROM` in the deployment environment. The default sender display name is
Zat House when the SMTP username is an email address; an explicit `EMAIL_FROM`
takes precedence. Templates do not configure or verify a mail provider.
