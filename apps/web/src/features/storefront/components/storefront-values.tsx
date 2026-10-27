import { HeartHandshake, PackageCheck, Sparkles } from "lucide-react";

import { StorefrontValueCard } from "./storefront-value-card";

const values = [
  {
    icon: PackageCheck,
    title: "Care in every detail",
    text: "Thoughtfully selected. Beautifully presented.",
  },
  {
    icon: HeartHandshake,
    title: "A little more personal",
    text: "Objects to keep. Gestures to remember.",
  },
  {
    icon: Sparkles,
    title: "Less, chosen better",
    text: "Everyday favourites with lasting character.",
  },
];

export function StorefrontValues() {
  return (
    <section
      aria-label="Our values"
      className="mb-16 grid gap-7 border-y py-9 sm:grid-cols-3 sm:gap-10"
    >
      {values.map(({ icon: Icon, title, text }) => (
        <StorefrontValueCard
          key={title}
          icon={Icon}
          title={title}
          text={text}
        />
      ))}
    </section>
  );
}
