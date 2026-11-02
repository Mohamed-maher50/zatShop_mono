import { LoginPage } from "@/features/auth";
import { AuthPageLayout } from "@/features/auth/server";

export default function DashboardLoginPage() {
  return (
    <AuthPageLayout fullHeight>
      <LoginPage />
    </AuthPageLayout>
  );
}
