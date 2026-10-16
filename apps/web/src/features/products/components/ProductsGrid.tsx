import { cn } from "@/lib/utils";
import React, { HtmlHTMLAttributes, ReactNode } from "react";

const ProductsGrid = ({
  children,
  className,
  style,
  ...props
}: HtmlHTMLAttributes<HTMLDivElement>) => {
  return (
    <div
      className={cn(
        "grid gap-1.5 gap-y-12 md:gap-y-10  grid-cols-2  md:grid-cols-2 lg:grid-cols-4  md:gap-3.5  ",
        className,
      )}
      style={{ ...style }}
      {...props}
    >
      {children}
    </div>
  );
};

export default ProductsGrid;
