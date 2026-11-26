'use client';

import { createContext, useContext, useEffect, useRef, RefObject, ReactNode } from 'react';
import { io, Socket } from 'socket.io-client';
import { useQueryClient, InfiniteData } from '@tanstack/react-query';
import { useAuthStore } from '@/stores/auth.store';
import { useChatStore, ChatMessage } from '@/stores/chat.store';
import { useNotificationStore } from '@/stores/notification.store';
import { JobFeedPage, JobRequest } from '@/features/jobs/hooks/use-job-feed';

const SocketContext = createContext<RefObject<Socket | null> | null>(null);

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
    socket.on('booking:request', (booking: JobRequest) => {
      queryClient.setQueryData<InfiniteData<JobFeedPage>>(['jobs', 'pending'], (old) => {
        if (!old) return old;
        const firstPage = old.pages[0];
        if (!firstPage) return old;
        return {
          ...old,
          pages: [{ ...firstPage, data: [booking, ...firstPage.data] }, ...old.pages.slice(1)],
        };
      });
      notifStore.addNotification({
        id: booking.id,
        type: 'BOOKING_REQUEST',
        title: 'New booking request',
        body: `${booking.category.name} · ${booking.scheduledStart}`,
      });
    });

    // New in Worker Phase 7
    socket.on('chat:message', ({ message }: { message: ChatMessage }) => {
      chatStore.addMessage(message);
      if (message.conversationId !== useChatStore.getState().activeConversationId) {
        notifStore.increment();
      }
    });

    socket.on('chat:typing', ({ userId, conversationId }: { userId: string; conversationId: string }) => {
      chatStore.setTyping(conversationId, userId, true);
      setTimeout(() => chatStore.setTyping(conversationId, userId, false), 3000);
    });

    socket.on('chat:presence', ({ userId, status }: { userId: string; status: 'online' | 'offline' | 'away' }) => {
      chatStore.setPresence(userId, status);
    });

    const heartbeat = setInterval(() => socket.emit('chat:heartbeat'), 60_000);

    return () => {
      clearInterval(heartbeat);
      socket.disconnect();
      socketRef.current = null;
    };
  }, [accessToken, queryClient]);

  return <SocketContext.Provider value={socketRef}>{children}</SocketContext.Provider>;
}

export const useSocket = () => useContext(SocketContext);
