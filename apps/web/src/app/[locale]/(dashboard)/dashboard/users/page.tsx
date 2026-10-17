"use client";

import { Button } from "@/components/ui/button";

import { Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import { DialogTrigger } from "@/components/ui/dialog";

export default function UsersPage() {
  const t = useTranslations("users");

  return (
    <div className="p-8">
      <div className="mb-8">
        <div className="flex items-center justify-between mb-2">
          <div>
            <h1 className="text-3xl font-bold text-foreground text-balance">
              {t("title")}
            </h1>
            <p className="text-muted-foreground mt-2">{t("subtitle")}</p>
          </div>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              {t("addButton")}
            </Button>
          </DialogTrigger>
        </div>
      </div>
    </div>
  );
}
