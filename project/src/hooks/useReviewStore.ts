// store/useAppStore.ts
import { create } from "zustand";
import { devtools, persist } from "zustand/middleware";
import axios from "axios";

// ----------------- Types -----------------
export interface User {
  _id: string;
  name: string;
  email: string;
  avatar?: string;
  token?: string;
}

export interface Place {
  _id: string;
  name: string;
  description: string;
  category: string;
  images?: string[];
  reviews?: Review[];
}

export interface Review {
  _id: string;
  user: User;
  rating: number;
  comment: string;
  createdAt: string;
}

// Auth slice state
interface AuthState {
  user: User | null;
  loading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  socialLogin: (provider: "google" | "facebook", token: string) => Promise<void>;
  logout: () => void;
}

// Places slice state
interface PlaceState {
  places: Place[];
  loadingPlaces: boolean;
  placeError: string | null;
  fetchPlaces: () => Promise<void>;
  addPlace: (placeData: Partial<Place>) => Promise<void>;
  savePlace: (placeId: string) => Promise<void>;
  addReview: (placeId: string, reviewData: { rating: number; comment: string }) => Promise<void>;
}

// ----------------- Combined Zustand Store -----------------
export const useAppStore = create<AuthState & PlaceState>()(
  devtools(
    persist(
      (set, get) => ({
        // ----- Auth slice -----
        user: null,
        loading: false,
        error: null,

        login: async (email, password) => {
          set({ loading: true, error: null });
          try {
            const { data } = await axios.post("/api/auth/login", { email, password });
            set({ user: data.user, loading: false });
          } catch (err: any) {
            set({ error: err.response?.data?.message || "Login failed", loading: false });
          }
        },

        register: async (name, email, password) => {
          set({ loading: true, error: null });
          try {
            const { data } = await axios.post("/api/auth/register", { name, email, password });
            set({ user: data.user, loading: false });
          } catch (err: any) {
            set({ error: err.response?.data?.message || "Registration failed", loading: false });
          }
        },

        socialLogin: async (provider, token) => {
          set({ loading: true, error: null });
          try {
            const { data } = await axios.post(`/api/auth/${provider}`, { token });
            set({ user: data.user, loading: false });
          } catch (err: any) {
            set({ error: err.response?.data?.message || "Social login failed", loading: false });
          }
        },

        logout: () => {
          set({ user: null });
        },

        // ----- Places slice -----
        places: [],
        loadingPlaces: false,
        placeError: null,

        fetchPlaces: async () => {
          set({ loadingPlaces: true, placeError: null });
          try {
            const { data } = await axios.get("/api/places");
            set({ places: data, loadingPlaces: false });
          } catch (err: any) {
            set({ placeError: err.response?.data?.message || "Failed to fetch places", loadingPlaces: false });
          }
        },

        addPlace: async (placeData) => {
          set({ loadingPlaces: true, placeError: null });
          try {
            const { data } = await axios.post("/api/places", placeData, {
              headers: { Authorization: `Bearer ${get().user?.token}` },
            });
            set({ places: [...get().places, data], loadingPlaces: false });
          } catch (err: any) {
            set({ placeError: err.response?.data?.message || "Failed to add place", loadingPlaces: false });
          }
        },

        savePlace: async (placeId) => {
          try {
            await axios.post(`/api/places/${placeId}/save`, {}, {
              headers: { Authorization: `Bearer ${get().user?.token}` },
            });
          } catch (err: any) {
            console.error(err);
          }
        },

        addReview: async (placeId, reviewData) => {
          try {
            const { data } = await axios.post(`/api/places/${placeId}/reviews`, reviewData, {
              headers: { Authorization: `Bearer ${get().user?.token}` },
            });
            set({
              places: get().places.map((p) =>
                p._id === placeId ? { ...p, reviews: [...(p.reviews || []), data] } : p
              ),
            });
          } catch (err: any) {
            console.error(err);
          }
        },
      }),
      { name: "app-store" }
    )
  )
);
