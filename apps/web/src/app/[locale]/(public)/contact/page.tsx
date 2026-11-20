import type { Metadata } from "next";
import { connection } from "next/server";

import { getLocalizedAlternates } from "@/app/seo";
import { getSiteOrigin } from "@/app/site-origin";
import { ContactView } from "@/features/contacts";
import { getContactSubjects } from "@/features/contacts/server";

export const metadata: Metadata = {
  title: "تواصل معنا | متجر ذات",
  description:
    "تواصل مع متجر ذات. نحن هنا لمساعدتك في الأسئلة المتعلقة بالمنتجات والطلبات وغير ذلك.",
  alternates: getLocalizedAlternates("/contact", "ar", getSiteOrigin()),
  robots: { index: false, follow: true },
};

export default async function ContactPage() {
  await connection();
  const subjects = await getContactSubjects();

  return (
    <ContactView
      subjects={subjects}
      email={process.env.CONTACT_EMAIL?.trim()}
      phone={process.env.CONTACT_PHONE?.trim()}
      location={process.env.CONTACT_LOCATION?.trim()}
      hours={process.env.CONTACT_HOURS?.trim()}
    />
  );
}
