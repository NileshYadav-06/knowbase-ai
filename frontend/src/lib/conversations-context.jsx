"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { api } from "@/lib/api";

// Shares the list of chats between the sidebar and the chat pages,
// so a new or renamed chat shows up in the sidebar right away.
const ConversationsContext = createContext(null);

export function ConversationsProvider({ children }) {
  const [conversations, setConversations] = useState([]);
  // "loading", "ready" or "error"
  const [status, setStatus] = useState("loading");
  const [page, setPage] = useState(1);
  const [pageCount, setPageCount] = useState(1);
  // The first question of a new chat, on its way to the chat page
  const firstQuestion = useRef(null);

  // Loads the newest chats again
  const reloadConversations = useCallback(async () => {
    try {
      const data = await api.get("/conversations");
      setConversations(data.conversations);
      setPage(1);
      setPageCount(data.pageCount);
      setStatus("ready");
    } catch {
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    reloadConversations();
  }, [reloadConversations]);

  // Adds the next, older chats to the end of the list
  async function loadOlderConversations() {
    const data = await api.get(`/conversations?page=${page + 1}`);
    setConversations((current) => {
      const knownIds = new Set(current.map((conversation) => conversation.id));
      return [...current, ...data.conversations.filter((conversation) => !knownIds.has(conversation.id))];
    });
    setPage(data.page);
    setPageCount(data.pageCount);
  }

  // The new chat page creates the chat and stores the question here. The chat
  // page takes it out and asks it. So people see their chat open immediately,
  // instead of waiting on the old page for the answer.
  const setFirstQuestion = useCallback((conversationId, text) => {
    firstQuestion.current = { conversationId, text };
  }, []);

  const takeFirstQuestion = useCallback((conversationId) => {
    if (firstQuestion.current?.conversationId !== conversationId) {
      return null;
    }
    const { text } = firstQuestion.current;
    firstQuestion.current = null;
    return text;
  }, []);

  const value = {
    conversations,
    status,
    hasOlder: page < pageCount,
    reloadConversations,
    loadOlderConversations,
    setFirstQuestion,
    takeFirstQuestion,
  };
  return <ConversationsContext.Provider value={value}>{children}</ConversationsContext.Provider>;
}

export function useConversations() {
  return useContext(ConversationsContext);
}
