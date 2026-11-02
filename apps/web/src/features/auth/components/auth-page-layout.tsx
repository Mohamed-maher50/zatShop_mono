import type { ReactNode } from "react";
import Image from "next/image";
import { getTranslations } from "next-intl/server";

interface AuthPageLayoutProps {
  children: ReactNode;
  fullHeight?: boolean;
}

export async function AuthPageLayout({
  children,
  fullHeight = false,
}: AuthPageLayoutProps) {
  const t = await getTranslations("auth");

  return (
    <main
      id="main"
      className={`mx-auto grid max-w-6xl items-center gap-8 px-5 py-10 sm:px-8 lg:grid-cols-2 lg:gap-16 lg:py-20 ${fullHeight ? "min-h-screen" : "min-h-[70vh]"}`}
    >
      <div className="order-2 w-full max-w-md justify-self-center py-8 lg:order-1">
        {children}
      </div>
      <div className="relative order-1 h-48 overflow-hidden bg-muted sm:h-64 lg:order-2 lg:h-full lg:min-h-[620px]">
        <Image
          src="/auth-editorial-v2.png"
          alt={t("imageAlt")}
          fill
          sizes="(max-width: 1024px) 100vw, 540px"
          className="object-cover object-[center_65%]"
        />
      </div>
    </main>
  );
}
