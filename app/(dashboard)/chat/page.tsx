'use client';

import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { useChatStore, Conversation } from '@/stores/chat.store';
import { ChatConversationList } from '@/features/chat/components/chat-conversation-list';
import { ChatMessageWindow } from '@/features/chat/components/chat-message-window';

export default function ChatListPage() {
  const setConversations = useChatStore((s) => s.setConversations);
  const conversations = useChatStore((s) => s.conversations);
  const activeConversationId = useChatStore((s) => s.activeConversationId);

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
        {/* Left Column: Conversations List */}
        <div className={`${activeConversationId ? 'hidden md:block' : 'block'} h-full`}>
          {isLoading ? (
            <div className="p-4 space-y-3">
              <div className="h-10 animate-pulse rounded-xl bg-landing-bg-alt" />
              <div className="h-16 animate-pulse rounded-xl bg-landing-bg-alt" />
              <div className="h-16 animate-pulse rounded-xl bg-landing-bg-alt" />
            </div>
          ) : (
            <ChatConversationList
              conversations={safeConversations}
              activeId={activeConversationId ?? undefined}
            />
          )}
        </div>

        {/* Right Column: Chat Window or Empty State */}
        <div className={`${!activeConversationId ? 'hidden md:flex' : 'flex'} h-full flex-col`}>
          {activeConversationId ? (
            <ChatMessageWindow conversationId={activeConversationId} />
          ) : (
            <div className="flex h-full flex-col items-center justify-center p-8 text-center bg-landing-bg-alt/10">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-landing-accent/10 text-landing-accent text-2xl font-bold mb-3">
                💬
              </div>
              <h3 className="text-sm font-bold text-landing-ink">Select a conversation</h3>
              <p className="mt-1 max-w-xs text-xs text-landing-ink-soft">
                Choose a client message from the left list to view chat history and reply.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
