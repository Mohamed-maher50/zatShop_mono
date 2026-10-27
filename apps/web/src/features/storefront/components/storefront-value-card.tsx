import type { LucideIcon } from "lucide-react";

interface StorefrontValueCardProps {
  icon: LucideIcon;
  title: string;
  text: string;
}

export function StorefrontValueCard({
  icon: Icon,
  title,
  text,
}: StorefrontValueCardProps) {
  return (
    <div className="flex items-start gap-4">
      <Icon className="mt-1 size-5 shrink-0" strokeWidth={1.25} />
      <div>
        <h3 className="text-xs font-medium">{title}</h3>
        <p className="mt-2 text-[11px] leading-5 text-muted-foreground">
          {text}
        </p>
      </div>
    </div>
  );
}
