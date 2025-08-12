// src/store/chatStore.ts
import { create } from "zustand";
import axios from "axios";

export interface User {
  _id: string;
  name: string;
  avatarUrl?: string;
}

export interface MessageContent {
  text?: string;
  [key: string]: any; // for media types
}

export interface Message {
  id: string;
  senderId: string;
  sender: {
    name: string;
    avatar?: string;
  };
  messageType: string;
  content: MessageContent;
  replyTo?: any;
  reactions?: any[];
  readBy?: any[];
  isEdited?: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface Chat {
  id: string;
  type: "direct" | "group";
  name?: string;
  avatar?: string;
  description?: string;
  lastMessage?: any;
  participants: { userId: User; role?: string }[];
  updatedAt: string;
}

interface ChatStore {
  chats: Chat[];
  messages: Record<string, Message[]>; // keyed by chatId
  loadingChats: boolean;
  loadingMessages: boolean;
  hasMoreMessages: Record<string, boolean>; // keyed by chatId

  fetchChats: (page?: number, limit?: number) => Promise<void>;
  fetchMessages: (chatId: string, page?: number, limit?: number, before?: string) => Promise<void>;
  sendMessage: (chatId: string, messageType: string, content: MessageContent, replyToId?: string) => Promise<void>;
  createChat: (participantIds: string[], chatType?: "direct" | "group", name?: string, description?: string) => Promise<Chat>;
}

export const useChatStore = create<ChatStore>((set, get) => ({
  chats: [],
  messages: {},
  loadingChats: false,
  loadingMessages: false,
  hasMoreMessages: {},

  fetchChats: async (page = 1, limit = 20) => {
    set({ loadingChats: true });
    try {
      const res = await axios.get(`/api/chats?page=${page}&limit=${limit}`, {
        withCredentials: true, // in case auth cookie is used
      });
      set({
        chats: res.data.data,
        loadingChats: false,
      });
    } catch (err) {
      console.error("Error fetching chats:", err);
      set({ loadingChats: false });
    }
  },

  fetchMessages: async (chatId, page = 1, limit = 50, before) => {
    set({ loadingMessages: true });
    try {
      const url = new URL(`/api/chats/${chatId}/messages`, window.location.origin);
      url.searchParams.set("page", page.toString());
      url.searchParams.set("limit", limit.toString());
      if (before) url.searchParams.set("before", before);

      const res = await axios.get(url.toString(), { withCredentials: true });

      const newMessages = res.data.data;
      set((state) => ({
        messages: {
          ...state.messages,
          [chatId]: [
            ...(state.messages[chatId] || []),
            ...newMessages,
          ],
        },
        hasMoreMessages: {
          ...state.hasMoreMessages,
          [chatId]: res.data.meta.hasMore,
        },
        loadingMessages: false,
      }));
    } catch (err) {
      console.error("Error fetching messages:", err);
      set({ loadingMessages: false });
    }
  },

  sendMessage: async (chatId, messageType, content, replyToId) => {
    try {
      const res = await axios.post(
        `/api/chats/${chatId}/messages`,
        { messageType, content, replyToId },
        { withCredentials: true }
      );

      const newMessage = res.data.data;
      set((state) => ({
        messages: {
          ...state.messages,
          [chatId]: [...(state.messages[chatId] || []), newMessage],
        },
      }));
    } catch (err) {
      console.error("Error sending message:", err);
    }
  },

  createChat: async (participantIds, chatType = "direct", name, description) => {
    try {
      const res = await axios.post(
        `/api/chats`,
        { participantIds, chatType, name, description },
        { withCredentials: true }
      );

      const chat = res.data.data;
      set((state) => ({
        chats: [chat, ...state.chats],
      }));
      return chat;
    } catch (err) {
      console.error("Error creating chat:", err);
      throw err;
    }
  },
}));
