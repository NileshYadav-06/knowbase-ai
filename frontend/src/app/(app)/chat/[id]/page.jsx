import { ChatThread } from "@/components/chat/ChatThread";

export const metadata = { title: "Chat" };

export default async function ChatPage({ params }) {
  const { id } = await params;
  // The key makes React start fresh when the user opens another chat
  return <ChatThread key={id} conversationId={id} />;
}
