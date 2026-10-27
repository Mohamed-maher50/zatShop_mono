import { SigninForm } from "@/features/auth";

// don't pass SigninForm direct for example export default SigninForm it will throw Error
export default function SigninPage() {
  return <SigninForm />;
}
