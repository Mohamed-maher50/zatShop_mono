"use client";

import { useTranslations } from "next-intl";
import { Paragraph, SectionTitle } from "@/components";
import { Button, Form } from "@/components/ui";
import { useProfileForm } from "../hooks/use-profile-form";
import { ProfileFields } from "./account-fields";

export function ProfileDetailsSection() {
  const t = useTranslations("account.profile");
  const { form, onSubmit, saving } = useProfileForm();
  return (
    <div className="border p-6 sm:p-8">
      <SectionTitle variant="compact">{t("detailsTitle")}</SectionTitle>
      <Paragraph size="small" muted className="mb-7 mt-3">
        {t("detailsDescription")}
      </Paragraph>
      <Form {...form}>
        <form onSubmit={onSubmit} noValidate>
          <ProfileFields form={form} />
          <Button
            type="submit"
            disabled={saving}
            className="mt-7 h-11 rounded-none px-6 text-xs"
          >
            {saving ? t("saving") : t("saveDetails")}
          </Button>
        </form>
      </Form>
    </div>
  );
}
