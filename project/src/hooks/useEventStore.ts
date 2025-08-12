import { create } from "zustand";
import { devtools } from "zustand/middleware";
import axios from "axios";

/** -------- Types -------- */
export interface Location {
  name: string;
  city: string;
  country: string;
}

export interface Organizer {
  id: string;
  name: string;
  avatar?: string;
}

export interface Schedule {
  startDate: string;
  endDate?: string;
}

export interface Capacity {
  maxAttendees?: number;
  currentAttendees: number;
}

export interface Pricing {
  amount?: number;
  currency?: string;
}

export interface Engagement {
  attendeeCount: number;
  interestedCount?: number;
}

export interface Media {
  coverImage?: string;
}

export interface Event {
  id: string;
  title: string;
  slug: string;
  description: string;
  category: string;
  type: string;
  schedule: Schedule;
  location: Location;
  organizer: Organizer;
  capacity: Capacity;
  pricing?: Pricing;
  media?: Media;
  engagement: Engagement;
  tags?: string[];
  createdAt: string;
}

export interface EventDetail extends Event {
  userAttendance?: string | null;
  recentAttendees?: {
    id: string;
    name: string;
    avatar?: string;
    status: string;
    joinedAt: string;
  }[];
}

/** -------- Store State -------- */
interface EventState {
  events: Event[];
  eventDetail: EventDetail | null;
  loading: boolean;
  error: string | null;
  fetchEvents: (params?: Record<string, any>) => Promise<void>;
  fetchEventDetail: (id: string) => Promise<void>;
  joinEvent: (id: string, status?: string) => Promise<void>;
  resetError: () => void;
}

/** -------- Zustand Store -------- */
export const useEventStore = create<EventState>()(
  devtools((set, get) => ({
    events: [],
    eventDetail: null,
    loading: false,
    error: null,

    /** Fetch paginated events */
    fetchEvents: async (params = {}) => {
      set({ loading: true, error: null });
      try {
        const res = await axios.get("/api/events", { params });
        set({ events: res.data.data, loading: false });
      } catch (err: any) {
        set({ error: err.message || "Failed to fetch events", loading: false });
      }
    },

    /** Fetch single event details */
    fetchEventDetail: async (id) => {
      set({ loading: true, error: null });
      try {
        const res = await axios.get(`/api/events/${id}`);
        set({ eventDetail: res.data.data, loading: false });
      } catch (err: any) {
        set({ error: err.message || "Failed to fetch event", loading: false });
      }
    },

    /** Join or update attendance status */
    joinEvent: async (id, status = "going") => {
      set({ loading: true, error: null });
      try {
        await axios.post(`/api/events/${id}/join`, { status });

        // Refresh details if we're on the event detail page
        if (get().eventDetail?.id === id) {
          await get().fetchEventDetail(id);
        }
        set({ loading: false });
      } catch (err: any) {
        set({ error: err.message || "Failed to join event", loading: false });
      }
    },

    /** Clear error */
    resetError: () => set({ error: null }),
  }))
);
