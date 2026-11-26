import { useEffect, useCallback } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSocket } from '@/providers/socket-provider';
import { useChatStore, ChatMessage } from '@/stores/chat.store';
import { useAuthStore } from '@/stores/auth.store';
import { apiClient } from '@/lib/api-client';
import { useDebouncedCallback } from 'use-debounce';

interface UploadResponse {
  data: { uploadUrl: string; fileUrl: string };
}

export function useChat(conversationId: string) {
  const socketRef = useSocket();
  const messages = useChatStore((s) => s.messages[conversationId] ?? []);
  const typing = useChatStore((s) => s.typing[conversationId] ?? {});
  const addOptimisticMessage = useChatStore((s) => s.addOptimisticMessage);
  const ackMessage = useChatStore((s) => s.ackMessage);
  const setMessages = useChatStore((s) => s.setMessages);

  useQuery({
    queryKey: ['chat', 'history', conversationId],
    queryFn: async () => {
      const { data } = await apiClient.get<{ data: ChatMessage[] }>(`/chat/${conversationId}/messages`);
      setMessages(conversationId, data.data);
      return data.data;
    },
  });

  useEffect(() => {
    const socket = socketRef?.current;
    socket?.emit('chat:join', { conversationId });
    return () => {
      socket?.emit('chat:leave', { conversationId });
    };
  }, [conversationId, socketRef]);

  const sendMessage = useCallback(
    (text: string) => {
      const senderId = useAuthStore.getState().user?.id ?? '';
      const tempId = `temp-${crypto.randomUUID()}`;
      addOptimisticMessage({
        id: tempId,
        conversationId,
        senderId,
        text,
        fileUrl: null,
        fileName: null,
        fileType: null,
        createdAt: new Date().toISOString(),
      });

      socketRef?.current?.emit('chat:send', { conversationId, text });
      socketRef?.current?.once('chat:message:ack', ({ messageId, sentAt }: { messageId: string; sentAt: string }) => {
        ackMessage(tempId, { id: messageId, conversationId, senderId, text, fileUrl: null, fileName: null, fileType: null, createdAt: sentAt });
      });
    },
    [socketRef, conversationId, addOptimisticMessage, ackMessage],
  );

  const sendFile = useCallback(
    async (file: File) => {
      const { data } = await apiClient.post<UploadResponse>('/chat/upload', {
        conversationId,
        mimeType: file.type,
        fileSize: file.size,
        filename: file.name,
      });
      await fetch(data.data.uploadUrl, { method: 'PUT', body: file, headers: { 'Content-Type': file.type } });

      socketRef?.current?.emit('chat:send', { conversationId, fileUrl: data.data.fileUrl, fileName: file.name, fileType: file.type });
    },
    [socketRef, conversationId],
  );

  const emitTyping = useDebouncedCallback(() => {
    socketRef?.current?.emit('chat:typing', { conversationId });
  }, 500);

  const markRead = useCallback(() => {
    socketRef?.current?.emit('chat:read', { conversationId, lastReadAt: new Date().toISOString() });
  }, [socketRef, conversationId]);

  const typingUserIds = Object.entries(typing)
    .filter(([, v]) => v)
    .map(([id]) => id);

  return { messages, typingUserIds, sendMessage, sendFile, emitTyping, markRead };
}
