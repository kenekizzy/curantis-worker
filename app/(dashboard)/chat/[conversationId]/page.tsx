'use client';

import { useQuery } from '@tanstack/react-query';
import { useParams } from 'next/navigation';
import { apiClient } from '@/lib/api-client';
import { useChatStore, Conversation } from '@/stores/chat.store';
import { ChatConversationList } from '@/features/chat/components/chat-conversation-list';
import { ChatMessageWindow } from '@/features/chat/components/chat-message-window';

export default function ChatWindowPage() {
  const { conversationId } = useParams<{ conversationId: string }>();
  const setConversations = useChatStore((s) => s.setConversations);
  const conversations = useChatStore((s) => s.conversations);

  const { isLoading } = useQuery({
    queryKey: ['chat', 'conversations'],
    queryFn: async () => {
      const { data } = await apiClient.get<{ data: Conversation[] }>('/chat/conversations');
      const convList = Array.isArray(data?.data) ? data.data : [];
      setConversations(convList);
      return convList;
    },
  });

  const safeConversations = Array.isArray(conversations) ? conversations : [];

  return (
    <div className="mx-auto max-w-5xl pb-12">
      <div className="mb-4">
        <h1 className="text-2xl font-bold text-landing-ink">Messages &amp; Chat</h1>
        <p className="mt-1 text-sm text-landing-ink-soft">
          Communicate directly with clients regarding active job requests, care requirements, and shift updates.
        </p>
      </div>

      <div className="h-[600px] overflow-hidden rounded-2xl border border-landing-border bg-white shadow-sm grid grid-cols-1 md:grid-cols-[320px_1fr]">
        {/* Left Column: Conversations List (Hidden on mobile when chat window active) */}
        <div className="hidden md:block h-full">
          {isLoading ? (
            <div className="p-4 space-y-3">
              <div className="h-10 animate-pulse rounded-xl bg-landing-bg-alt" />
              <div className="h-16 animate-pulse rounded-xl bg-landing-bg-alt" />
            </div>
          ) : (
            <ChatConversationList
              conversations={safeConversations}
              activeId={conversationId}
            />
          )}
        </div>

        {/* Right Column: Chat Window */}
        <div className="h-full flex flex-col">
          <ChatMessageWindow conversationId={conversationId} />
        </div>
      </div>
    </div>
  );
}
