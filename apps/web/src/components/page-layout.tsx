import type { ComponentProps, ReactNode } from "react";
import { Fragment } from "react";

import { Link } from "@/lib/navigation";
import { cn } from "@/lib/utils";

const contentContainerClassName =
  "mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12";

interface ContentContainerProps extends ComponentProps<"div"> {
  as?: "div" | "section";
}

export function ContentContainer({
  as = "div",
  className,
  ...props
}: ContentContainerProps) {
  const classes = cn(contentContainerClassName, className);
  return as === "section" ? (
    <section className={classes} {...props} />
  ) : (
    <div className={classes} {...props} />
  );
}

interface PageContainerProps {
  children: ReactNode;
  className?: string;
  id?: string;
  variant?: "storefront" | "dashboard";
}

export function PageContainer({
  children,
  className,
  id,
  variant = "storefront",
}: PageContainerProps) {
  if (variant === "dashboard") {
    return (
      <div className={cn("p-4 md:p-6 lg:p-8", className)} id={id}>
        {children}
      </div>
    );
  }

  return (
    <main
      id={id ?? "main"}
      className={cn(contentContainerClassName, className)}
    >
      {children}
    </main>
  );
}

interface PageHeaderProps extends ComponentProps<"header"> {
  variant?: "storefront" | "dashboard";
}

export function PageHeader({
  className,
  variant = "storefront",
  ...props
}: PageHeaderProps) {
  return (
    <header
      className={cn(
        variant === "storefront"
          ? "flex flex-wrap items-end justify-between gap-5 pb-10 pt-5 sm:pb-14"
          : "mb-6 md:mb-8",
        className,
      )}
      {...props}
    />
  );
}

interface PageBreadcrumbItem {
  label: string;
  href?: string;
}

interface PageBreadcrumbProps {
  items: readonly PageBreadcrumbItem[];
  label: string;
  className?: string;
}

export function PageBreadcrumb({
  items,
  label,
  className,
}: PageBreadcrumbProps) {
  return (
    <nav
      aria-label={label}
      className={cn(
        "flex flex-wrap items-center gap-x-3 gap-y-2 py-6 text-xs text-muted-foreground",
        className,
      )}
    >
      {items.map((item, index) => (
        <Fragment key={`${item.label}-${index}`}>
          {index > 0 && <span aria-hidden="true">/</span>}
          {item.href ? (
            <Link href={item.href} className="hover:underline">
              {item.label}
            </Link>
          ) : (
            <span
              aria-current={index === items.length - 1 ? "page" : undefined}
            >
              {item.label}
            </span>
          )}
        </Fragment>
      ))}
    </nav>
  );
}
