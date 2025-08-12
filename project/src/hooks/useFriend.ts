import { create } from "zustand";
import axios from "axios";

export interface Notification {
  id: string;
  type: string;
  title: string;
  message: string;
  data?: Record<string, any>;
  priority?: string;
  status: string;
  isRead: boolean;
  readAt?: string;
  clickedAt?: string;
  createdAt: string;
  expiresAt?: string;
}

export interface NotificationMeta {
  total: number;
  unreadCount: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface NotificationStats {
  total: number;
  unread: number;
  read: number;
  byType: Record<string, { total: number; unread: number }>;
  byPriority: Record<string, { total: number; unread: number }>;
}

/* ========= Friends Types ========= */
export interface FriendUser {
  _id: string;
  name: string;
  avatarUrl?: string;
  isActive?: boolean;
}

export interface Friendship {
  id: string;
  friend: FriendUser;
  status: "pending" | "accepted" | "declined";
  connectionType?: string;
  acceptedAt?: string;
  createdAt: string;
  interaction?: any;
}

export interface FriendRequest {
  _id: string;
  requester: FriendUser;
  recipient: FriendUser;
  status: "pending";
  createdAt: string;
}

/* ========= Store State ========= */
interface StoreState {
  /* Notifications */
  notifications: Notification[];
  notificationMeta: NotificationMeta | null;
  notificationStats: NotificationStats | null;

  /* Friends */
  friends: Friendship[];
  requests: FriendRequest[];

  /* Common state */
  loading: Record<string, boolean>;
  error: Record<string, string | null>;

  /* Notification Actions */
  fetchNotifications: (
    params?: Partial<{
      page: number;
      limit: number;
      type: string;
      status: string;
      priority: string;
    }>
  ) => Promise<void>;
  markAsRead: (id: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  deleteNotification: (id: string) => Promise<void>;
  fetchNotificationStats: () => Promise<void>;
  trackClick: (id: string) => Promise<string | undefined>;

  /* Friends Actions */
  sendFriendRequest: (id: string, message?: string) => Promise<void>;
  respondToRequest: (id: string, action: "accept" | "decline") => Promise<void>;
  fetchFriends: (status?: string, page?: number, limit?: number) => Promise<void>;
  fetchRequests: (type?: "received" | "sent") => Promise<void>;
  removeFriend: (id: string) => Promise<void>;
}

/* ========= Store ========= */
export const useAppStore = create<StoreState>((set, get) => ({
  notifications: [],
  notificationMeta: null,
  notificationStats: null,

  friends: [],
  requests: [],

  loading: {},
  error: {},

  /* ================= Notifications ================= */
  fetchNotifications: async (params) => {
    set((state) => ({
      loading: { ...state.loading, fetchNotifications: true },
      error: { ...state.error, fetchNotifications: null },
    }));
    try {
      const { data } = await axios.get("/api/notifications", { params });
      set({
        notifications: data.data,
        notificationMeta: data.meta,
      });
    } catch (err: any) {
      set((state) => ({
        error: {
          ...state.error,
          fetchNotifications: err.message || "Failed to fetch notifications",
        },
      }));
    } finally {
      set((state) => ({
        loading: { ...state.loading, fetchNotifications: false },
      }));
    }
  },

  markAsRead: async (id) => {
    try {
      await axios.put(`/api/notifications/${id}/seen`);
      set((state) => ({
        notifications: state.notifications.map((n) =>
          n.id === id ? { ...n, isRead: true, readAt: new Date().toISOString() } : n
        ),
      }));
    } catch (err: any) {
      set({ error: { ...get().error, markAsRead: err.message || "Failed to mark as read" } });
    }
  },

  markAllAsRead: async () => {
    try {
      await axios.put("/api/notifications/mark-all-read");
      set((state) => ({
        notifications: state.notifications.map((n) =>
          n.isRead ? n : { ...n, isRead: true, readAt: new Date().toISOString() }
        ),
      }));
    } catch (err: any) {
      set({ error: { ...get().error, markAllAsRead: err.message || "Failed to mark all as read" } });
    }
  },

  deleteNotification: async (id) => {
    try {
      await axios.delete(`/api/notifications/${id}`);
      set((state) => ({
        notifications: state.notifications.filter((n) => n.id !== id),
      }));
    } catch (err: any) {
      set({ error: { ...get().error, deleteNotification: err.message || "Failed to delete" } });
    }
  },

  fetchNotificationStats: async () => {
    try {
      const { data } = await axios.get("/api/notifications/stats");
      set({ notificationStats: data.data });
    } catch (err: any) {
      set({
        error: {
          ...get().error,
          fetchNotificationStats: err.message || "Failed to fetch stats",
        },
      });
    }
  },

  trackClick: async (id) => {
    try {
      const { data } = await axios.post(`/api/notifications/${id}/click`);
      set((state) => ({
        notifications: state.notifications.map((n) =>
          n.id === id ? { ...n, isRead: true, readAt: new Date().toISOString() } : n
        ),
      }));
      return data.data?.actionUrl;
    } catch (err: any) {
      set({ error: { ...get().error, trackClick: err.message || "Failed to track click" } });
    }
  },

  /* ================= Friends ================= */
  sendFriendRequest: async (id, message) => {
    set((state) => ({
      loading: { ...state.loading, sendFriendRequest: true },
      error: { ...state.error, sendFriendRequest: null },
    }));
    try {
      await axios.post(`/api/friends/${id}`, { message });
    } catch (err: any) {
      set((state) => ({
        error: {
          ...state.error,
          sendFriendRequest: err.message || "Failed to send friend request",
        },
      }));
    } finally {
      set((state) => ({
        loading: { ...state.loading, sendFriendRequest: false },
      }));
    }
  },

  respondToRequest: async (id, action) => {
    set((state) => ({
      loading: { ...state.loading, respondToRequest: true },
      error: { ...state.error, respondToRequest: null },
    }));
    try {
      await axios.put(`/api/friends/${id}`, { action });
      await get().fetchRequests();
    } catch (err: any) {
      set((state) => ({
        error: {
          ...state.error,
          respondToRequest: err.message || "Failed to respond to request",
        },
      }));
    } finally {
      set((state) => ({
        loading: { ...state.loading, respondToRequest: false },
      }));
    }
  },

  fetchFriends: async (status = "accepted", page = 1, limit = 20) => {
    set((state) => ({
      loading: { ...state.loading, fetchFriends: true },
      error: { ...state.error, fetchFriends: null },
    }));
    try {
      const res = await axios.get(`/api/friends`, { params: { status, page, limit } });
      set({ friends: res.data.data });
    } catch (err: any) {
      set((state) => ({
        error: { ...state.error, fetchFriends: err.message || "Failed to fetch friends" },
      }));
    } finally {
      set((state) => ({
        loading: { ...state.loading, fetchFriends: false },
      }));
    }
  },

  fetchRequests: async (type = "received") => {
    set((state) => ({
      loading: { ...state.loading, fetchRequests: true },
      error: { ...state.error, fetchRequests: null },
    }));
    try {
      const res = await axios.get(`/api/friends/requests`, { params: { type } });
      set({ requests: res.data.data });
    } catch (err: any) {
      set((state) => ({
        error: { ...state.error, fetchRequests: err.message || "Failed to fetch friend requests" },
      }));
    } finally {
      set((state) => ({
        loading: { ...state.loading, fetchRequests: false },
      }));
    }
  },

  removeFriend: async (id) => {
    set((state) => ({
      loading: { ...state.loading, removeFriend: true },
      error: { ...state.error, removeFriend: null },
    }));
    try {
      await axios.delete(`/api/friends/${id}`);
      await get().fetchFriends();
    } catch (err: any) {
      set((state) => ({
        error: { ...state.error, removeFriend: err.message || "Failed to remove friend" },
      }));
    } finally {
      set((state) => ({
        loading: { ...state.loading, removeFriend: false },
      }));
    }
  },
}));
