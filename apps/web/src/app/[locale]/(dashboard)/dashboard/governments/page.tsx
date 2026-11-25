import { DashboardGovernmentsView } from "@/features/governments";
import { getAllGovernments } from "@/features/governments/server";

export default async function GovernmentsPage() {
  const governments = await getAllGovernments();
  return <DashboardGovernmentsView governments={governments} />;
}
