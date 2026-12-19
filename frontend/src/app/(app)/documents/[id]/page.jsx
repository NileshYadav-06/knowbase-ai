import { DocumentDetails } from "@/components/documents/DocumentDetails";

export const metadata = { title: "Document" };

// [id] in the folder name is the changing part of the address: /documents/<id>
// ?page=12 at the end opens page 12
export default async function DocumentPage({ params, searchParams }) {
  const { id } = await params;
  const { page } = await searchParams;
  return <DocumentDetails documentId={id} initialPage={Number.parseInt(page, 10) || 1} />;
}
