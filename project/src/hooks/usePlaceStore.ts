// store/usePlacesStore.ts
import { create } from "zustand";
import axios from "axios";

export interface Place {
  id: string;
  name: string;
  slug: string;
  description: string;
  category: string;
  location: {
    city: string;
    country: string;
    coordinates: [number, number];
  };
  ratings: {
    averageRating: number;
    totalReviews: number;
    ratingBreakdown: Record<string, number>;
  };
  stats: {
    popularityScore: number;
    totalSaves: number;
  };
  media?: {
    coverImage?: string;
  };
  features?: {
    accessibility?: string[];
    sustainability?: string[];
  };
  tags: string[];
  isSaved: boolean;
  createdAt: string;
}

export interface PlaceMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface Post {
  id: string;
  author: {
    id: string;
    name: string;
    avatar?: string;
  };
  content: {
    text?: string;
    media?: string;
  };
  type?: string;
  engagement: {
    likes: {
      count: number;
      users: { userId: string }[];
    };
  };
  isLiked: boolean;
  createdAt: string;
}

interface PlacesState {
  places: Place[];
  meta: PlaceMeta | null;
  selectedPlace: Place | null;
  placePosts: Post[];
  loading: boolean;
  error: string | null;

  fetchPlaces: (params?: Record<string, any>) => Promise<void>;
  fetchPlaceDetail: (id: string) => Promise<void>;
  savePlace: (
    id: string,
    data?: { collection?: any; personalNotes?: string; tags?: string[]; visitStatus?: string }
  ) => Promise<void>;
  fetchPlacePosts: (id: string, params?: { page?: number; limit?: number }) => Promise<void>;
  ratePlace: (id: string, rating: number, review?: string) => Promise<void>;
}

export const usePlacesStore = create<PlacesState>((set, get) => ({
  places: [],
  meta: null,
  selectedPlace: null,
  placePosts: [],
  loading: false,
  error: null,

  fetchPlaces: async (params = {}) => {
    set({ loading: true, error: null });
    try {
      const res = await axios.get("/api/places", { params });
      set({
        places: res.data.data,
        meta: res.data.meta,
        loading: false,
      });
    } catch (err: any) {
      set({ error: err.response?.data?.message || err.message, loading: false });
    }
  },

  fetchPlaceDetail: async (id) => {
    set({ loading: true, error: null });
    try {
      const res = await axios.get(`/api/places/${id}`);
      set({ selectedPlace: res.data.data, loading: false });
    } catch (err: any) {
      set({ error: err.response?.data?.message || err.message, loading: false });
    }
  },

  savePlace: async (id, data = {}) => {
    set({ loading: true, error: null });
    try {
      await axios.post(`/api/places/${id}/save`, data);
      // Refresh place detail after saving
      await get().fetchPlaceDetail(id);
      set({ loading: false });
    } catch (err: any) {
      set({ error: err.response?.data?.message || err.message, loading: false });
    }
  },

  fetchPlacePosts: async (id, params = {}) => {
    set({ loading: true, error: null });
    try {
      const res = await axios.get(`/api/places/${id}/posts`, { params });
      set({ placePosts: res.data.data, loading: false });
    } catch (err: any) {
      set({ error: err.response?.data?.message || err.message, loading: false });
    }
  },

  ratePlace: async (id, rating, review) => {
    set({ loading: true, error: null });
    try {
      await axios.post(`/api/places/${id}/rate`, { rating, review });
      // Refresh place detail after rating
      await get().fetchPlaceDetail(id);
      set({ loading: false });
    } catch (err: any) {
      set({ error: err.response?.data?.message || err.message, loading: false });
    }
  },
}));
