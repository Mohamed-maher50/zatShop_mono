import { SigninForm } from "@/components/auth/SigninForm";

// don't pass SigninForm direct for example export default SigninForm it will throw Error
export default function SigninPage() {
  return <SigninForm />;
}
