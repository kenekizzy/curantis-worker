'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Conversation } from '@/stores/chat.store';
import { IconUser } from '@/components/shared/icons';

export function ChatConversationList({
  conversations,
  activeId,
}: {
  conversations: Conversation[];
  activeId?: string;
}) {
  const [search, setSearch] = useState('');

  const safeConversations = Array.isArray(conversations) ? conversations : [];

  const filtered = safeConversations.filter((c) =>
    c.clientName?.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="flex h-full flex-col bg-white border-r border-landing-border/60">
      {/* Header & Search */}
      <div className="p-4 border-b border-landing-border/60">
        <h2 className="text-lg font-bold text-landing-ink">Messages</h2>
        <div className="mt-3">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search conversations..."
            className="w-full rounded-xl border border-landing-border bg-landing-bg-alt/40 px-3.5 py-2 text-xs text-landing-ink placeholder:text-landing-ink-soft/50 focus:border-landing-accent focus:outline-none focus:ring-2 focus:ring-landing-accent/20 transition-all"
          />
        </div>
      </div>

      {/* Conversations List */}
      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {filtered.length === 0 ? (
          <div className="p-6 text-center text-xs text-landing-ink-soft">
            {search ? 'No matching conversations' : 'No messages yet'}
          </div>
        ) : (
          filtered.map((conv) => {
            const isActive = conv.id === activeId;

            return (
              <Link
                key={conv.id}
                href={`/chat/${conv.id}`}
                className={`flex items-center justify-between rounded-xl p-3 transition-all ${
                  isActive
                    ? 'bg-landing-accent/10 border border-landing-accent/30 shadow-2xs'
                    : 'hover:bg-landing-bg-alt/60'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0 pr-2">
                  <div className="relative shrink-0">
                    <div
                      className="h-10 w-10 rounded-full border border-landing-border bg-landing-bg-alt bg-cover bg-center flex items-center justify-center text-landing-accent"
                      style={conv.clientAvatarUrl ? { backgroundImage: `url(${conv.clientAvatarUrl})` } : undefined}
                    >
                      {!conv.clientAvatarUrl && <IconUser className="h-5 w-5" />}
                    </div>
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-bold text-landing-ink">
                      {conv.clientName || 'Client'}
                    </p>
                    <p className="truncate text-[11px] text-landing-ink-soft mt-0.5">
                      {conv.lastMessagePreview || 'Start a conversation...'}
                    </p>
                  </div>
                </div>

                {conv.unreadCount > 0 && (
                  <span className="shrink-0 rounded-full bg-landing-accent px-2 py-0.5 text-[10px] font-bold text-white shadow-xs">
                    {conv.unreadCount}
                  </span>
                )}
              </Link>
            );
          })
        )}
      </div>
    </div>
  );
}
