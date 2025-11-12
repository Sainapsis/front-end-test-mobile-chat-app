import { useMemo } from "react";
import type { Message } from "@/src/core/chats/domain/message";
import { useDebounce } from "./useDebounce";

interface UseChatMessagesProps {
  messages: Message[];
  searchQuery: string;
}

export function useChatMessages({
  messages,
  searchQuery,
}: UseChatMessagesProps) {
  const debouncedSearchQuery = useDebounce(searchQuery, 300);

  const filteredMessages = useMemo(() => {
    if (!debouncedSearchQuery.trim()) return messages;

    const query = debouncedSearchQuery.toLowerCase();
    return messages.filter((msg) => msg.text.toLowerCase().includes(query));
  }, [messages, debouncedSearchQuery]);

  return {
    filteredMessages,
    debouncedSearchQuery,
    isSearching: debouncedSearchQuery.trim().length > 0,
  };
}
