import { SigninForm } from "@/features/auth";
import { authOptions } from "@/features/auth/server";
import { Suspense } from "react";

// don't pass SigninForm direct for example export default SigninForm it will throw Error
export default function SigninPage() {
  return (
    <Suspense>
      <SigninForm
        googleAvailable={authOptions.providers.some(
          (provider) => provider.id === "google",
        )}
      />
    </Suspense>
  );
}
