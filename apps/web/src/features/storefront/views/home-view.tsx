import { Suspense } from "react";

import { HomeDiscovery } from "../components/home-discovery";
import { HomeHero } from "../components/home-hero";

interface HomeViewProps {
  locale: string;
}

export function HomeView({ locale }: HomeViewProps) {
  return (
    <main id="main">
      <HomeHero />
      <Suspense
        fallback={
          <p
            role="status"
            className="py-16 text-center text-sm text-muted-foreground"
          >
            Loading collections…
          </p>
        }
      >
        <HomeDiscovery locale={locale} />
      </Suspense>
    </main>
  );
}
