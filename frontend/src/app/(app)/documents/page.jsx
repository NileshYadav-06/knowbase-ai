import { DocumentLibrary } from "@/components/documents/DocumentLibrary";
import { PageHeader } from "@/components/layout/PageHeader";

export const metadata = { title: "Documents" };

export default function DocumentsPage() {
  return (
    <>
      <PageHeader title="Documents" />
      <DocumentLibrary />
    </>
  );
}
