import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

export function Eyebrow({ className, ...props }: ComponentProps<"p">) {
  return (
    <p
      className={cn(
        "mb-4 text-[10px] uppercase tracking-[0.22em] text-muted-foreground",
        className,
      )}
      {...props}
    />
  );
}

interface PageTitleProps extends ComponentProps<"h1"> {
  variant?: "storefront" | "dashboard";
}

export function PageTitle({
  className,
  variant = "storefront",
  ...props
}: PageTitleProps) {
  return (
    <h1
      className={cn(
        variant === "storefront"
          ? "text-4xl font-medium tracking-[-0.05em] sm:text-5xl"
          : "text-2xl font-bold text-foreground text-balance md:text-3xl",
        className,
      )}
      {...props}
    />
  );
}

interface SectionTitleProps extends ComponentProps<"h2"> {
  variant?: "storefront" | "compact";
}

export function SectionTitle({
  className,
  variant = "storefront",
  ...props
}: SectionTitleProps) {
  return (
    <h2
      className={cn(
        variant === "storefront"
          ? "text-3xl font-medium tracking-[-0.045em] sm:text-4xl"
          : "text-xl font-medium tracking-tight",
        className,
      )}
      {...props}
    />
  );
}

interface ParagraphProps extends ComponentProps<"p"> {
  size?: "body" | "small" | "caption";
  muted?: boolean;
}

export function Paragraph({
  className,
  size = "body",
  muted = false,
  ...props
}: ParagraphProps) {
  return (
    <p
      className={cn(
        size === "body" && "text-sm leading-7",
        size === "small" && "text-xs leading-6",
        size === "caption" && "text-xs",
        muted && "text-muted-foreground",
        className,
      )}
      {...props}
    />
  );
}

export function PageDescription({ className, ...props }: ComponentProps<"p">) {
  return (
    <Paragraph muted className={cn("mt-5 max-w-xl", className)} {...props} />
  );
}
