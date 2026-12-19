import { DashboardContent } from "@/components/dashboard/DashboardContent";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";

export const metadata = { title: "Dashboard" };

export default function DashboardPage() {
  return (
    <>
      <DashboardHeader />
      <DashboardContent />
    </>
  );
}
