import type { HTMLAttributes, ReactNode } from "react";

import { cn } from "@/lib/utils";

interface AuthFormShellProps extends HTMLAttributes<HTMLDivElement> {
  title: string;
  description: string;
  children: ReactNode;
}

export function AuthFormShell({
  title,
  description,
  children,
  className,
  ...props
}: AuthFormShellProps) {
  return (
    <div className={cn("flex flex-col gap-6 py-2", className)} {...props}>
      <div className="flex flex-col items-start gap-2 text-start">
        <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
        <p className="text-sm leading-6 text-muted-foreground">{description}</p>
      </div>
      {children}
    </div>
  );
}
