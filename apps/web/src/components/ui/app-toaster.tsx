import {
  AlertDiamondIcon,
  AlertSquareIcon,
  Loading03Icon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Toaster } from "sonner";

export function AppToaster() {
  return (
    <Toaster
      className="app-toaster"
      closeButton
      position="top-center"
      toastOptions={{
        style: {
          background: "var(--popover)",
          borderColor: "var(--border)",
          borderRadius: "var(--radius)",
          color: "var(--popover-foreground)",
          fontFamily: "inherit",
          boxShadow: "0 12px 32px -12px rgb(0 0 0 / 0.25)",
        },
      }}
      icons={{
        success: <HugeiconsIcon icon={Tick02Icon} size={16} />,
        info: <HugeiconsIcon icon={AlertSquareIcon} size={16} />,
        warning: <HugeiconsIcon icon={AlertSquareIcon} size={16} />,
        error: <HugeiconsIcon icon={AlertDiamondIcon} size={16} />,
        loading: (
          <HugeiconsIcon
            icon={Loading03Icon}
            className="animate-spin"
            size={16}
          />
        ),
      }}
    />
  );
}
