import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { Card } from "@/components/ui/card";

interface CategoryPairCardProps {
  href: string;
  image: string;
  label: string;
  locale: string;
  text: string;
  title: string;
}

export function CategoryPairCard({
  href,
  image,
  label,
  locale,
  text,
  title,
}: CategoryPairCardProps) {
  return (
    <Link href={`/${locale}${href}`} className="group">
      <Card className="gap-0 overflow-hidden rounded-none border-0 py-0 shadow-none">
        <div className="relative aspect-[1.65/1] overflow-hidden bg-muted">
          <Image
            src={image}
            alt={text}
            fill
            sizes="(max-width: 768px) 100vw, 650px"
            className="object-cover transition-transform duration-700 group-hover:scale-105 motion-reduce:transition-none"
          />
        </div>
        <div className="flex items-end justify-between gap-4 bg-muted px-6 py-7 sm:px-8">
          <div>
            <p className="text-[9px] uppercase tracking-[0.2em] text-muted-foreground">
              {label}
            </p>
            <h2 className="mt-3 text-2xl font-medium tracking-tight sm:text-3xl">
              {title}
            </h2>
            <p className="mt-2 text-xs text-muted-foreground">{text}</p>
          </div>
          <ArrowUpRight className="size-5 shrink-0" />
        </div>
      </Card>
    </Link>
  );
}
