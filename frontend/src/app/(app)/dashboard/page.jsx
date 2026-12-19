import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { RecentDocuments } from "@/components/dashboard/RecentDocuments";

export const metadata = { title: "Dashboard" };

// Phase 9 adds the numbers and the recent chats.
export default function DashboardPage() {
  return (
    <>
      <DashboardHeader />
      <RecentDocuments />
    </>
  );
}
