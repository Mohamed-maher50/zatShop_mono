import { ArrowUpLeft, Clock3, Mail, MapPin, Phone } from "lucide-react";

import { PageBreadcrumb, PageContainer } from "@/components";
import type { CreateContactInput } from "@repo/zod";

import { ContactForm } from "../components/contact-form";

interface ContactViewProps {
  subjects: CreateContactInput["subject"][];
  email?: string;
  phone?: string;
  location?: string;
  hours?: string;
}

export function ContactView({
  subjects,
  email,
  phone,
  location,
  hours,
}: ContactViewProps) {
  const hasContactDetails = Boolean(email || phone || location || hours);

  return (
    <PageContainer className="pb-24 sm:pb-32">
      <PageBreadcrumb
        label="مسار التنقل"
        items={[{ label: "الرئيسية", href: "/" }, { label: "تواصل معنا" }]}
      />

      <header className="grid gap-8 border-b border-border pb-12 pt-10 sm:pb-16 sm:pt-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)] lg:items-end lg:gap-20">
        <div>
          <p className="mb-5 flex items-center gap-3 text-[11px] font-medium tracking-[0.14em] text-muted-foreground">
            <span className="h-px w-8 bg-foreground" aria-hidden="true" />
            تواصل معنا
          </p>
          <h1 className="max-w-2xl text-5xl font-medium leading-[1.15] tracking-tight text-foreground sm:text-6xl lg:text-7xl">
            نسعد بسماعك.
          </h1>
        </div>
        <p className="max-w-md text-base leading-8 text-muted-foreground sm:text-lg">
          عندك سؤال عن منتج أو طلب؟ اكتب لنا التفاصيل، وسنراجع رسالتك ونرد عليك
          من خلال بريدك الإلكتروني.
        </p>
      </header>

      <div className="grid gap-12 pt-12 sm:pt-16 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)] lg:gap-16 xl:gap-24">
        <aside className="order-2 lg:order-1 lg:pt-3">
          <p className="mb-3 text-[11px] font-medium tracking-[0.12em] text-muted-foreground">
            طرق التواصل
          </p>
          <h2 className="max-w-xs text-2xl font-medium leading-snug tracking-tight sm:text-3xl">
            اختر الطريقة المناسبة لك.
          </h2>
          <p className="mt-5 max-w-sm text-sm leading-7 text-muted-foreground">
            يمكنك إرسال رسالة من النموذج، أو استخدام بيانات التواصل المتاحة
            أدناه.
          </p>

          {hasContactDetails && (
            <div className="mt-9 border-t border-border">
              {email && (
                <div className="flex gap-4 border-b border-border py-5">
                  <Mail
                    className="mt-1 size-5 shrink-0"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <h3 className="text-xs text-muted-foreground">
                      البريد الإلكتروني
                    </h3>
                    <a
                      className="mt-1 block break-all text-sm font-medium hover:underline"
                      href={`mailto:${email}`}
                    >
                      {email}
                    </a>
                  </div>
                </div>
              )}
              {phone && (
                <div className="flex gap-4 border-b border-border py-5">
                  <Phone
                    className="mt-1 size-5 shrink-0"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                  <div>
                    <h3 className="text-xs text-muted-foreground">الهاتف</h3>
                    <a
                      className="mt-1 block text-sm font-medium hover:underline"
                      dir="ltr"
                      href={`tel:${phone.replace(/[^+\d]/g, "")}`}
                    >
                      {phone}
                    </a>
                  </div>
                </div>
              )}
              {location && (
                <div className="flex gap-4 border-b border-border py-5">
                  <MapPin
                    className="mt-1 size-5 shrink-0"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                  <div>
                    <h3 className="text-xs text-muted-foreground">الموقع</h3>
                    <p className="mt-1 text-sm font-medium">{location}</p>
                  </div>
                </div>
              )}
              {hours && (
                <div className="flex gap-4 border-b border-border py-5">
                  <Clock3
                    className="mt-1 size-5 shrink-0"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                  <div>
                    <h3 className="text-xs text-muted-foreground">
                      ساعات العمل
                    </h3>
                    <p className="mt-1 text-sm font-medium leading-6">
                      {hours}
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}
        </aside>

        <section
          aria-labelledby="contact-form-title"
          className="order-1 border border-border bg-card px-6 py-8 sm:px-10 sm:py-10 lg:order-2 lg:px-12 lg:py-12"
        >
          <div className="mb-9 flex items-start justify-between gap-5 border-b border-border pb-8">
            <div>
              <p className="mb-3 text-[11px] font-medium tracking-[0.12em] text-muted-foreground">
                رسالة جديدة
              </p>
              <h2
                id="contact-form-title"
                className="text-2xl font-medium tracking-tight sm:text-3xl"
              >
                أرسل لنا رسالة
              </h2>
              <p className="mt-3 text-sm leading-7 text-muted-foreground">
                املأ الحقول التالية لنتمكن من مساعدتك.
              </p>
            </div>
            <ArrowUpLeft
              className="hidden size-7 shrink-0 text-muted-foreground sm:block"
              strokeWidth={1}
              aria-hidden="true"
            />
          </div>
          <ContactForm subjects={subjects} />
        </section>
      </div>
    </PageContainer>
  );
}
