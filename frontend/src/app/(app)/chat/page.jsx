import { NewChat } from "@/components/chat/NewChat";

export const metadata = { title: "New chat" };

// /chat?document=<id> starts with that document already chosen
export default async function NewChatPage({ searchParams }) {
  const { document } = await searchParams;
  return (
    <div className="px-4 py-6 sm:px-8 sm:py-10">
      {/* The key makes "New chat" in the sidebar start over with no document chosen */}
      <NewChat key={document ?? "all"} initialDocumentId={document} />
    </div>
  );
}
