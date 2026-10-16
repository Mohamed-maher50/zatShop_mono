"use client";
import type { ComponentProps, FC, PropsWithChildren } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { usePathname, useRouter } from "next/navigation";

const RestQueryButton: FC<
  PropsWithChildren & ComponentProps<typeof Button>
> = ({ children, onClick, ...props }) => {
  const pathname = usePathname();
  const { replace } = useRouter();
  return (
    <Button
      onClick={(e) => {
        replace(`${pathname}`, { scroll: false });
        onClick?.call(null, e);
      }}
      {...props}
    >
      {children}
    </Button>
  );
};

export default RestQueryButton;
