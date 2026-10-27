import { HomeDiscovery } from "../components/home-discovery";
import { HomeHero } from "../components/home-hero";

interface HomeViewProps {
  locale: string;
}

export function HomeView({ locale }: HomeViewProps) {
  return (
    <main id="main">
      <HomeHero />
      <HomeDiscovery locale={locale} />
    </main>
  );
}
