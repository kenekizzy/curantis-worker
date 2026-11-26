'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useChat } from '../hooks/use-chat';
import { useChatStore } from '@/stores/chat.store';
import { useAuthStore } from '@/stores/auth.store';
import { IconArrowLeft, IconUser, IconCheck } from '@/components/shared/icons';

export function ChatMessageWindow({ conversationId }: { conversationId: string }) {
  const { messages, typingUserIds, sendMessage, sendFile, emitTyping, markRead } = useChat(conversationId);
  const setActiveConversation = useChatStore((s) => s.setActiveConversation);
  const conversations = useChatStore((s) => s.conversations);
  const userId = useAuthStore((s) => s.user?.id);
  const [draft, setDraft] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const currentConv = conversations.find((c) => c.id === conversationId);

  useEffect(() => {
    setActiveConversation(conversationId);
    markRead();
  }, [conversationId, messages.length, setActiveConversation, markRead]);

  // Scroll to bottom when messages update
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, typingUserIds.length]);

  const handleSend = () => {
    if (!draft.trim()) return;
    sendMessage(draft.trim());
    setDraft('');
  };

  return (
    <div className="flex h-full flex-col bg-white">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-landing-border/60 p-4">
        <div className="flex items-center gap-3">
          <Link
            href="/chat"
            className="md:hidden text-landing-ink-soft hover:text-landing-ink transition-colors"
          >
            <IconArrowLeft className="h-5 w-5" />
          </Link>

          <div className="h-10 w-10 shrink-0 rounded-full border border-landing-border bg-landing-bg-alt flex items-center justify-center text-landing-accent">
            <IconUser className="h-5 w-5" />
          </div>

          <div>
            <h3 className="text-sm font-bold text-landing-ink">
              {currentConv?.clientName || 'Client Messaging'}
            </h3>
            <p className="text-[11px] text-emerald-700 font-medium flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Active Chat Channel
            </p>
          </div>
        </div>

        {currentConv?.bookingId && (
          <Link
            href={`/bookings/${currentConv.bookingId}`}
            className="rounded-xl border border-landing-border bg-landing-bg-alt/50 px-3 py-1.5 text-xs font-bold text-landing-ink hover:bg-landing-bg-alt transition-colors"
          >
            View Job Details
          </Link>
        )}
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-landing-bg-alt/10">
        {messages.length === 0 ? (
          <div className="flex h-full items-center justify-center text-center p-8">
            <div>
              <p className="text-xs font-bold text-landing-ink">No messages yet in this conversation</p>
              <p className="mt-1 text-[11px] text-landing-ink-soft">
                Send a message below to start communicating with the client.
              </p>
            </div>
          </div>
        ) : (
          messages.map((msg) => {
            const isMe = msg.senderId === userId;

            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-xs shadow-2xs ${
                    isMe
                      ? 'bg-landing-accent text-white rounded-br-none font-medium'
                      : 'bg-white border border-landing-border text-landing-ink rounded-bl-none'
                  } ${msg.status === 'sending' ? 'opacity-70' : ''}`}
                >
                  {msg.text && <p className="whitespace-pre-wrap leading-relaxed">{msg.text}</p>}

                  {msg.fileUrl && (
                    <div className="mt-1.5">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={msg.fileUrl}
                        alt="Chat attachment"
                        className="max-h-48 rounded-xl object-cover shadow-sm border border-black/10"
                      />
                    </div>
                  )}

                  <div
                    className={`mt-1 flex items-center justify-end gap-1 text-[9px] ${
                      isMe ? 'text-white/80' : 'text-landing-ink-soft'
                    }`}
                  >
                    <span>
                      {new Date(msg.createdAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                    {isMe && <IconCheck className="h-3 w-3" />}
                  </div>
                </div>
              </div>
            );
          })
        )}

        {typingUserIds.length > 0 && (
          <div className="flex items-center gap-1 text-xs text-landing-ink-soft italic pt-1">
            <span className="h-1.5 w-1.5 rounded-full bg-landing-accent animate-bounce" />
            Client is typing...
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Bar */}
      <div className="border-t border-landing-border/60 p-3 bg-white">
        <div className="flex items-center gap-2">
          <input
            type="file"
            id="chat-file-input"
            className="hidden"
            onChange={(e) => e.target.files?.[0] && sendFile(e.target.files[0])}
          />

          <button
            type="button"
            onClick={() => document.getElementById('chat-file-input')?.click()}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-landing-border bg-landing-bg-alt/50 text-landing-ink-soft hover:bg-landing-bg-alt hover:text-landing-ink transition-colors"
            title="Attach file"
          >
            📎
          </button>

          <input
            value={draft}
            onChange={(e) => {
              setDraft(e.target.value);
              emitTyping();
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder="Type your message..."
            className="flex-1 rounded-xl border border-landing-border bg-landing-bg-alt/30 px-3.5 py-2.5 text-xs text-landing-ink placeholder:text-landing-ink-soft/50 focus:border-landing-accent focus:outline-none focus:ring-2 focus:ring-landing-accent/20 transition-all"
          />

          <button
            type="button"
            onClick={handleSend}
            disabled={!draft.trim()}
            className="rounded-xl bg-landing-accent px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-landing-accent-strong disabled:opacity-50 transition-all"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
}
