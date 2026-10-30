"use client";

import * as DirectionPrimitive from "@radix-ui/react-direction";

type Direction = "ltr" | "rtl";

export function DirectionProvider({
  children,
  direction,
}: {
  children: React.ReactNode;
  direction: Direction;
}) {
  return (
    <DirectionPrimitive.Provider dir={direction}>
      {children}
    </DirectionPrimitive.Provider>
  );
}

export function useDirection() {
  return DirectionPrimitive.useDirection();
}
