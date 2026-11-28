"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import type { components } from "@/lib";
import { apiQuery } from "@/lib";

import type { ProfileInput } from "../schemas/account.schema";
import { profileSchema } from "../schemas/account.schema";

type User = components["schemas"]["User"];

function getProfileValues(user?: User): ProfileInput {
  return {
    name: user?.name ?? "",
    email: user?.email ?? "",
    phone: user?.phone ?? "",
  };
}

export function useProfileForm() {
  const t = useTranslations("account.profile");
  const queryClient = useQueryClient();
  const profileQuery = apiQuery.useQuery("get", "/users/getMe", undefined, {
    staleTime: 60_000,
  });
  const updateProfile = apiQuery.useMutation("put", "/users/updateMe");
  const profile = profileQuery.data?.data;
  const form = useForm<ProfileInput>({
    resolver: zodResolver(profileSchema),
    defaultValues: getProfileValues(),
  });

  useEffect(() => {
    if (profile) form.reset(getProfileValues(profile));
  }, [form, profile]);

  async function submit(values: ProfileInput) {
    await updateProfile.mutateAsync({
      body: {
        name: values.name,
        email: values.email,
        phone: values.phone || undefined,
      },
    });
    await queryClient.invalidateQueries({
      queryKey: ["get", "/users/getMe"],
    });
  }

  async function onSubmit(values: ProfileInput) {
    const submission = submit(values);
    toast.promise(submission, {
      loading: t("saving"),
      success: t("saveSuccess"),
      error: t("saveError"),
    });
    await submission.catch(() => undefined);
  }

  return {
    form,
    onSubmit: form.handleSubmit(onSubmit),
    profile,
    profileQuery,
    saving: updateProfile.isPending,
  };
}
