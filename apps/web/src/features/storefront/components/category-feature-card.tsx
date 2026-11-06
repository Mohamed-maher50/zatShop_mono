import { ArrowUpRight } from "lucide-react";
import Image from "next/image";

import { Link } from "@/lib/navigation";
import { Button } from "@/components/ui/button";

interface CategoryFeatureCardProps {
  image: string;
  imageAlt: string;
  eyebrow: string;
  title: string;
  description: string;
  href: string;
  linkLabel: string;
}

export function CategoryFeatureCard({
  image,
  imageAlt,
  eyebrow,
  title,
  description,
  href,
  linkLabel,
}: CategoryFeatureCardProps) {
  return (
    <div className="overflow-hidden bg-primary text-primary-foreground lg:sticky lg:top-32">
      <div className="relative aspect-[1.15/1]">
        <Image
          src={image}
          alt={imageAlt}
          fill
          sizes="(max-width: 1024px) 100vw, 550px"
          className="object-cover"
        />
      </div>
      <div className="px-7 py-9 sm:px-9">
        <p className="mb-4 text-[9px] uppercase tracking-[0.2em] text-primary-foreground/60">
          {eyebrow}
        </p>
        <h3 className="max-w-72 text-3xl font-medium leading-tight tracking-tight">
          {title}
        </h3>
        <p className="mt-4 max-w-sm text-xs leading-6 text-primary-foreground/65">
          {description}
        </p>
        <Button
          asChild
          variant="link"
          className="mt-6 h-auto gap-2 px-0 text-xs text-primary-foreground"
        >
          <Link href={href}>
            {linkLabel} <ArrowUpRight className="size-4" />
          </Link>
        </Button>
      </div>
    </div>
  );
}
