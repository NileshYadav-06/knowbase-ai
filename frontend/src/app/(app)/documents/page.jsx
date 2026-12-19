import { PageHeader } from "@/components/layout/PageHeader";
import { EmptyState } from "@/components/ui/EmptyState";

export const metadata = { title: "Documents" };

// Phase 5 adds uploading and the document list here.
export default function DocumentsPage() {
  return (
    <>
      <PageHeader title="Documents" />
      <EmptyState
        icon="file"
        title="No documents yet"
        text="Uploading is still being built. Your PDFs will be listed here, and only you will be able to see them."
      />
    </>
  );
}
