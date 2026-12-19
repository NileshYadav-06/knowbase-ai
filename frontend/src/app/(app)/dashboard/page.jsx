import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { EmptyState } from "@/components/ui/EmptyState";

export const metadata = { title: "Dashboard" };

// Nobody can have documents yet, so the empty state is always correct for now.
// Phase 9 adds the real numbers and the lists of recent documents and chats.
export default function DashboardPage() {
  return (
    <>
      <DashboardHeader />
      <EmptyState
        icon="file"
        title="Add your first document"
        text="Upload a PDF with readable text, such as lecture notes, a manual or a report. When it is ready, ask a question and open the page behind the answer."
      />
    </>
  );
}
