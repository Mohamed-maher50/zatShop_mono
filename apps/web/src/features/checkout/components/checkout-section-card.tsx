import type { ReactNode } from "react";

interface CheckoutSectionCardProps {
  children: ReactNode;
  title: string;
  prefix: ReactNode;
}

export function CheckoutSectionCard({
  children,
  title,
  prefix,
}: CheckoutSectionCardProps) {
  return (
    <section className="border p-6 sm:p-8">
      <h2 className="mb-6 flex items-center gap-3 text-xl font-medium tracking-tight">
        {prefix}
        {title}
      </h2>
      {children}
    </section>
  );
}
