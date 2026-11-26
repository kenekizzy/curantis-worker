# Worker Phase 7 — Chat

> Zustand chat store · Socket.io integration · Optimistic send/ack · File attachments · Presence
> **Estimated time:** ~3 days · Depends on backend Phase 8's Socket.io gateway

---

## 📋 Table of Contents

- [Goal](#-goal)
- [Step 1 — Chat Zustand Store](#-step-1--chat-zustand-store)
- [Step 2 — Extending the Socket Provider](#-step-2--extending-the-socket-provider)
- [Step 3 — use-chat Hook](#-step-3--use-chat-hook)
- [Step 4 — Chat List & Window](#-step-4--chat-list--window)
- [Step 5 — File Attachments](#-step-5--file-attachments)
- [API Reference](#-api-reference)
- [Verification Checklist](#-verification-checklist)
- [Common Pitfalls](#-common-pitfalls)

---

## 🎯 Goal

Workers chat with their booked clients once a booking reaches `CONFIRMED` status, per the access rules backend Phase 8's `ChatService.canAccess` enforces. This phase builds the same optimistic-send-then-ack pattern documented for the client app and admin dashboard, here implemented with Zustand's direct-setter style rather than Redux actions or NgRx effects — the same contract, three different state libraries.

---

## 🗂️ Step 1 — Chat Zustand Store

```typescript
// stores/chat.store.ts
import { create } from 'zustand';

export interface ChatMessage {
  id: string;
  conversationId: string;
  senderId: string;
  text: string | null;
  fileUrl: string | null;
  fileName: string | null;
  fileType: string | null;
  createdAt: string;
  status?: 'sending' | 'sent';
}

export interface Conversation {
  id: string;
  bookingId: string | null;
  clientName: string;
  lastMessagePreview: string;
  unreadCount: number;
}

interface ChatState {
  conversations: Conversation[];
  activeConversationId: string | null;
  messages: Record<string, ChatMessage[]>;
  typing: Record<string, Record<string, boolean>>;
  presence: Record<string, 'online' | 'offline' | 'away'>;

  setConversations: (c: Conversation[]) => void;
  setActiveConversation: (id: string) => void;
  setMessages: (conversationId: string, msgs: ChatMessage[]) => void;
  addMessage: (msg: ChatMessage) => void;
  addOptimisticMessage: (msg: ChatMessage) => void;
  ackMessage: (tempId: string, confirmed: ChatMessage) => void;
  setTyping: (conversationId: string, userId: string, isTyping: boolean) => void;
  setPresence: (userId: string, status: 'online' | 'offline' | 'away') => void;
}

export const useChatStore = create<ChatState>()((set) => ({
  conversations: [],
  activeConversationId: null,
  messages: {},
  typing: {},
  presence: {},

  setConversations: (conversations) => set({ conversations }),
  setActiveConversation: (id) => set({ activeConversationId: id }),

  setMessages: (conversationId, msgs) =>
    set((s) => ({ messages: { ...s.messages, [conversationId]: msgs } })),

  addMessage: (msg) =>
    set((s) => ({
      messages: {
        ...s.messages,
        [msg.conversationId]: [...(s.messages[msg.conversationId] ?? []), msg],
      },
    })),

  addOptimisticMessage: (msg) =>
    set((s) => ({
      messages: {
        ...s.messages,
        [msg.conversationId]: [...(s.messages[msg.conversationId] ?? []), { ...msg, status: 'sending' }],
      },
    })),

  ackMessage: (tempId, confirmed) =>
    set((s) => {
      const updated = { ...s.messages };
      for (const [convId, msgs] of Object.entries(updated)) {
        const idx = msgs.findIndex((m) => m.id === tempId);
        if (idx !== -1) {
          updated[convId] = [...msgs.slice(0, idx), { ...confirmed, status: 'sent' }, ...msgs.slice(idx + 1)];
          break;
        }
      }
      return { messages: updated };
    }),

  setTyping: (conversationId, userId, isTyping) =>
    set((s) => ({
      typing: { ...s.typing, [conversationId]: { ...(s.typing[conversationId] ?? {}), [userId]: isTyping } },
    })),

  setPresence: (userId, status) =>
    set((s) => ({ presence: { ...s.presence, [userId]: status } })),
}));
```

> ⚠️ **This store's shape is deliberately near-identical to the Redux `ChatSlice` (client app) and NgRx `ChatState` (admin dashboard).** The optimistic-message-then-ack flow, the per-conversation message map, and the typing/presence dictionaries keyed by conversation and user ID are the same contract implemented three times. If you're building this phase having already built the equivalent in another app's documentation, the logic should feel completely familiar — only the syntax for reading and updating state changes between Zustand's direct setters, Redux's dispatched actions, and NgRx's action/reducer/effect triad.

---

## 🔌 Step 2 — Extending the Socket Provider

The `SocketProvider` from Worker Phase 5 already establishes the connection and handles `booking:request`. This phase adds the chat-specific event handlers to that same provider.

```typescript
// providers/socket-provider.tsx (extended from Worker Phase 5)
'use client';

import { createContext, useContext, useEffect, useRef, ReactNode } from 'react';
import { io, Socket } from 'socket.io-client';
import { useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '@/stores/auth.store';
import { useChatStore } from '@/stores/chat.store';
import { useNotificationStore } from '@/stores/notification.store';

const SocketContext = createContext<Socket | null>(null);

export function SocketProvider({ children }: { children: ReactNode }) {
  const socketRef = useRef<Socket | null>(null);
  const accessToken = useAuthStore((s) => s.accessToken);
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!accessToken) return;

    const socket = io(`${process.env.NEXT_PUBLIC_WS_URL}/chat`, {
      auth: { token: accessToken },
      transports: ['websocket'],
    });
    socketRef.current = socket;

    const chatStore = useChatStore.getState();
    const notifStore = useNotificationStore.getState();

    // From Worker Phase 5
    socket.on('booking:request', (booking) => {
      queryClient.setQueryData(['jobs', 'pending'], (old: any) => {
        if (!old) return old;
        const firstPage = old.pages[0];
        return { ...old, pages: [{ ...firstPage, data: [booking, ...firstPage.data] }, ...old.pages.slice(1)] };
      });
      notifStore.addNotification({ id: booking.id, type: 'BOOKING_REQUEST', title: 'New booking request', body: booking.category.name });
    });

    // New in this phase
    socket.on('chat:message', ({ message }) => {
      chatStore.addMessage(message);
      if (message.conversationId !== useChatStore.getState().activeConversationId) {
        notifStore.increment();
      }
    });

    socket.on('chat:typing', ({ userId, conversationId }) => {
      chatStore.setTyping(conversationId, userId, true);
      setTimeout(() => chatStore.setTyping(conversationId, userId, false), 3000);
    });

    socket.on('chat:presence', ({ userId, status }) => {
      chatStore.setPresence(userId, status);
    });

    const heartbeat = setInterval(() => socket.emit('chat:heartbeat'), 60_000);

    return () => {
      clearInterval(heartbeat);
      socket.disconnect();
    };
  }, [accessToken, queryClient]);

  return <SocketContext.Provider value={socketRef.current}>{children}</SocketContext.Provider>;
}

export const useSocket = () => useContext(SocketContext);
```

> ⚠️ **`useChatStore.getState()` is used inside the socket event handlers, not the `useChatStore()` hook, for exactly the same reason as the Axios interceptor in Worker Phase 1.** This `useEffect` body runs once per socket lifecycle, outside any component's render cycle in the conventional sense — calling the hook form here would either error or, worse, capture a stale closure over the store's state at the time the effect first ran, never seeing subsequent updates.

---

## 🪝 Step 3 — use-chat Hook

```typescript
// features/chat/hooks/use-chat.ts
import { useEffect, useCallback } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSocket } from '@/providers/socket-provider';
import { useChatStore } from '@/stores/chat.store';
import { apiClient } from '@/lib/api-client';
import { useDebouncedCallback } from 'use-debounce';

export function useChat(conversationId: string) {
  const socket = useSocket();
  const messages = useChatStore((s) => s.messages[conversationId] ?? []);
  const typing = useChatStore((s) => s.typing[conversationId] ?? {});
  const addOptimisticMessage = useChatStore((s) => s.addOptimisticMessage);
  const ackMessage = useChatStore((s) => s.ackMessage);
  const setMessages = useChatStore((s) => s.setMessages);

  useQuery({
    queryKey: ['chat', 'history', conversationId],
    queryFn: async () => {
      const { data } = await apiClient.get(`/chat/${conversationId}/messages`);
      setMessages(conversationId, data.data);
      return data.data;
    },
  });

  useEffect(() => {
    socket?.emit('chat:join', { conversationId });
    return () => { socket?.emit('chat:leave', { conversationId }); };
  }, [conversationId, socket]);

  const sendMessage = useCallback((text: string) => {
    const tempId = `temp-${crypto.randomUUID()}`;
    addOptimisticMessage({ id: tempId, conversationId, senderId: 'me', text, fileUrl: null, fileName: null, fileType: null, createdAt: new Date().toISOString() });

    socket?.emit('chat:send', { conversationId, text });
    socket?.once('chat:message:ack', ({ messageId, sentAt }: { messageId: string; sentAt: string }) => {
      ackMessage(tempId, { id: messageId, conversationId, senderId: 'me', text, fileUrl: null, fileName: null, fileType: null, createdAt: sentAt });
    });
  }, [socket, conversationId, addOptimisticMessage, ackMessage]);

  const sendFile = useCallback(async (file: File) => {
    const { data } = await apiClient.post('/chat/upload', { conversationId, mimeType: file.type, fileSize: file.size, filename: file.name });
    await fetch(data.data.uploadUrl, { method: 'PUT', body: file, headers: { 'Content-Type': file.type } });

    socket?.emit('chat:send', { conversationId, fileUrl: data.data.fileUrl, fileName: file.name, fileType: file.type });
  }, [socket, conversationId]);

  const emitTyping = useDebouncedCallback(() => {
    socket?.emit('chat:typing', { conversationId });
  }, 500);

  const markRead = useCallback(() => {
    socket?.emit('chat:read', { conversationId, lastReadAt: new Date().toISOString() });
  }, [socket, conversationId]);

  const typingUserIds = Object.entries(typing).filter(([, v]) => v).map(([id]) => id);

  return { messages, typingUserIds, sendMessage, sendFile, emitTyping, markRead };
}
```

```bash
npm install use-debounce
```

> ⚠️ **`socket?.once('chat:message:ack', ...)` registers a fresh, single-use listener inside `sendMessage` itself, not in the provider's `useEffect`.** This is the same reasoning documented in the admin chat phase — each send needs its own correlated ack, and a persistent listener registered once would receive every ack for every message ever sent in the session, making `tempId` correlation ambiguous the moment a worker sends two messages in quick succession.

---

## 📋 Step 4 — Chat List & Window

```typescript
// app/(dashboard)/chat/page.tsx
'use client';

import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { useChatStore } from '@/stores/chat.store';
import Link from 'next/link';

export default function ChatListPage() {
  const setConversations = useChatStore((s) => s.setConversations);
  const conversations = useChatStore((s) => s.conversations);
  const presence = useChatStore((s) => s.presence);

  useQuery({
    queryKey: ['chat', 'conversations'],
    queryFn: async () => {
      const { data } = await apiClient.get('/chat/conversations');
      setConversations(data.data);
      return data.data;
    },
  });

  return (
    <div className="space-y-1">
      {conversations.map((conv) => (
        <Link key={conv.id} href={`/chat/${conv.id}`}
              className="flex items-center justify-between rounded-md p-2 hover:bg-[--color-background-tertiary]">
          <div>
            <p className="text-xs font-medium">{conv.clientName}</p>
            <p className="text-[11px] text-[--color-text-secondary]">{conv.lastMessagePreview}</p>
          </div>
          {conv.unreadCount > 0 && (
            <span className="rounded-full bg-[--color-hw-600] px-1.5 py-0.5 text-[10px] text-white">{conv.unreadCount}</span>
          )}
        </Link>
      ))}
    </div>
  );
}
```

```typescript
// app/(dashboard)/chat/[conversationId]/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { useChat } from '@/features/chat/hooks/use-chat';
import { useChatStore } from '@/stores/chat.store';
import { useAuthStore } from '@/stores/auth.store';

export default function ChatWindowPage() {
  const { conversationId } = useParams<{ conversationId: string }>();
  const { messages, typingUserIds, sendMessage, sendFile, emitTyping, markRead } = useChat(conversationId);
  const setActiveConversation = useChatStore((s) => s.setActiveConversation);
  const userId = useAuthStore((s) => s.user?.id);
  const [draft, setDraft] = useState('');

  useEffect(() => {
    setActiveConversation(conversationId);
    markRead();
  }, [conversationId, messages.length, setActiveConversation, markRead]);

  return (
    <div className="flex h-[500px] flex-col rounded-[--radius-card] border border-[--color-border-tertiary]">
      <div className="flex-1 space-y-1.5 overflow-y-auto p-3">
        {messages.map((msg) => (
          <div key={msg.id}
               className={`max-w-[70%] rounded-lg px-2.5 py-1.5 text-xs ${msg.senderId === userId ? 'ml-auto bg-[--color-hw-600] text-white' : 'bg-[--color-background-tertiary]'} ${msg.status === 'sending' ? 'opacity-60' : ''}`}>
            {msg.text}
            {msg.fileUrl && <img src={msg.fileUrl} alt="Chat attachment" className="mt-1 max-h-32 rounded" />}
          </div>
        ))}
        {typingUserIds.length > 0 && <p className="text-[11px] italic text-[--color-text-tertiary]">Typing...</p>}
      </div>

      <div className="flex gap-1.5 border-t border-[--color-border-tertiary] p-2">
        <input type="file" id="file-input" className="hidden"
               onChange={(e) => e.target.files?.[0] && sendFile(e.target.files[0])} />
        <button onClick={() => document.getElementById('file-input')?.click()}
                className="rounded-md border px-2 text-xs">📎</button>
        <input value={draft} onChange={(e) => { setDraft(e.target.value); emitTyping(); }}
               onKeyDown={(e) => e.key === 'Enter' && (sendMessage(draft), setDraft(''))}
               placeholder="Type a message..."
               className="flex-1 rounded-md border px-2.5 py-1.5 text-xs" />
        <button onClick={() => { sendMessage(draft); setDraft(''); }}
                className="rounded-md bg-[--color-hw-600] px-3 py-1.5 text-xs text-white">
          Send
        </button>
      </div>
    </div>
  );
}
```

> ⚠️ **`markRead()` is called inside a `useEffect` keyed on `messages.length`, not just on mount.** A worker viewing an already-open conversation should have new incoming messages marked as read as they arrive, not only when first navigating to the chat — re-running this effect whenever the message count changes keeps the read receipt accurate without requiring the worker to leave and re-enter the conversation.

---

## 📎 Step 5 — File Attachments

File upload reuses the identical presigned-URL pattern established in Worker Phase 2 (identity documents) and Worker Phase 3 (avatar) — `POST /chat/upload` returns a presigned S3 URL, the file is PUT directly to S3, and only the resulting `fileUrl` is sent over the socket.

```typescript
// Already implemented in use-chat.ts's sendFile function (Step 3) — no additional code needed here.
// This section documents the constraint, not new implementation.
```

> ⚠️ **The 10MB file size limit and the allowed MIME type list (`image/jpeg`, `image/png`, `image/gif`, `image/webp`, `application/pdf`, `audio/mpeg`, `audio/ogg`) are enforced server-side in backend Phase 8's `ChatService.uploadAttachment` — this frontend doesn't duplicate that validation in `sendFile`.** Consider adding a lightweight client-side pre-check (file size and `accept` attribute on the file input) purely as a fast-feedback UX improvement, but never treat it as the actual security boundary — the backend check is what matters.

---

## 📡 API Reference

| Method/Event | Endpoint or Socket Event | Purpose |
|---|---|---|
| GET | `/chat/conversations` | List own conversations |
| GET | `/chat/:id/messages` | Message history |
| POST | `/chat/upload` | Presigned upload URL for attachments |
| WS `chat:join` | Socket | Join a conversation room |
| WS `chat:send` | Socket | Send message or attachment |
| WS `chat:typing` | Socket | Broadcast typing indicator |
| WS `chat:read` | Socket | Mark messages as read |
| WS `chat:leave` | Socket | Leave a conversation room |
| WS `chat:message` | Socket (incoming) | New message in joined room |
| WS `chat:message:ack` | Socket (incoming) | Confirmation of own sent message |
| WS `chat:typing` | Socket (incoming) | Another user is typing |
| WS `chat:presence` | Socket (incoming) | Presence change |

---

## ✅ Verification Checklist

- [ ] Opening a conversation loads the last 50 messages via the REST history fetch
- [ ] Sending a message shows it immediately with reduced opacity ("sending" state), then resolves to full opacity once the ack arrives
- [ ] A message sent from the client app (in a separate browser tab/session) appears in the worker's chat window in real time, with the correct alignment (incoming = left, own = right)
- [ ] Typing indicator appears within roughly 500ms of the other party typing and clears after 3 seconds of inactivity
- [ ] Sending a file attachment completes the full presign → S3 PUT → socket send sequence and renders inline for both parties
- [ ] Navigating away from a conversation and back correctly re-joins the room (confirm via the `chat:join` event firing again in the Network/WS frames panel)
- [ ] A booking request notification (`booking:request`) and a chat message (`chat:message`) arriving in close succession both update their respective state correctly without interfering with each other

---

## ⚠️ Common Pitfalls

> **Pitfall: `senderId: 'me'` as a literal placeholder string in the optimistic message, rather than the actual authenticated user's ID.**
> The example code in Step 3 uses `'me'` as a shortcut — in the real implementation, pull the actual `userId` from `useAuthStore.getState().user?.id` so that the message alignment logic in Step 4 (`msg.senderId === userId`) works correctly from the very first optimistic render, not just after the ack replaces it with the server's real `senderId`.

> **Pitfall: assuming the booking status that unlocked this conversation never changes mid-session.**
> Backend Phase 8's `canAccess` is re-checked on every `chat:join` and `chat:send`, not just once. If a booking gets cancelled while a chat window is open, the next message send will fail server-side. Handle the `{ error: 'FORBIDDEN' }` response shape from `chat:send` gracefully in the UI — at minimum, show an inline message explaining the conversation is no longer active, rather than a silent failure where the worker's message appears to send but never actually does.

---

## ➡️ Next Phase

Move to **Worker Phase 8 — Reviews & Experience Log**, the final phase, which closes the loop on the booking lifecycle by surfacing client feedback and, for HS users, the experience log built from completed bookings.

---

## References

- @context/coding-standards.md
- @context/overall-project-structure.md
- @context/project-overview.md