"use client";
import { usePathname, useRouter } from "@/lib/i18n/navigation";

const useRestQuery = () => {
  const router = useRouter();
  const pathName = usePathname();
  if (typeof window != "undefined" && location.search)
    return () => router.replace(pathName);
  return () => {};
};

export default useRestQuery;
