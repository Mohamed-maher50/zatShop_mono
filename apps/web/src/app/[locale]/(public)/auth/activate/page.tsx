import { Suspense } from "react";

import { AccountActivationForm } from "@/features/auth";

export default function ActivateAccountPage() {
  return (
    <Suspense>
      <AccountActivationForm />
    </Suspense>
  );
}
