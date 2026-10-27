import { ResetPasswordForm } from "@/features/auth";
import { Suspense } from "react";
export default async function page() {
  return (
    <Suspense fallback={<div>Loading RestPasswordForm...</div>}>
      <ResetPasswordForm />;
    </Suspense>
  );
}
