import { SigninForm } from "@/features/auth";
import { Suspense } from "react";

// don't pass SigninForm direct for example export default SigninForm it will throw Error
export default function SigninPage() {
  return (
    <Suspense>
      <SigninForm />
    </Suspense>
  );
}
