import type { ReactNode } from "react";

import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface AuthFormCardProps {
  children: ReactNode;
  className?: string;
  contentClassName?: string;
}

export function AuthFormCard({
  children,
  className,
  contentClassName,
}: AuthFormCardProps) {
  return (
    <Card className={cn("overflow-hidden py-0", className)}>
      <CardContent className={cn("grid p-0 md:grid-cols-2", contentClassName)}>
        {children}
      </CardContent>
    </Card>
  );
}
