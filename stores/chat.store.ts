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
  clientAvatarUrl?: string | null;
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

  setMessages: (conversationId, msgs) => set((s) => ({ messages: { ...s.messages, [conversationId]: msgs } })),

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

  setPresence: (userId, status) => set((s) => ({ presence: { ...s.presence, [userId]: status } })),
}));
