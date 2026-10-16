import { VerificationForm } from "@/components/auth/VerificationForm";
import { Suspense } from "react";

export default function VerificationPage() {
  return (
    <Suspense fallback={<div>loading Verification Form....</div>}>
      <VerificationForm />
    </Suspense>
  );
}
