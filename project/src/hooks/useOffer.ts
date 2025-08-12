// src/store/useOfferStore.ts
import { create } from 'zustand';
import axios from 'axios';

// ----------------- Types -----------------
export interface Offer {
  id: string;
  title: string;
  description: string;
  type: 'percentage' | 'fixed_amount' | 'free_ride';
  discount: number;
  discountUnit: string;
  code: string;
  validUntil: string;
  minimumAmount: number | null;
  maximumDiscount: number | null;
  usageLimit?: number;
  usageCount?: number;
  userUsageLimit?: number;
  targetAudience?: string;
  isFeatured?: boolean;
  termsConditions?: string;
  applicableRides?: string[] | null;
  applicablePartners?: string[] | null;
  isValid?: boolean;
}

export interface ApplyOfferResponse {
  originalAmount: number;
  discountAmount: number;
  finalAmount: number;
  offer: Pick<Offer, 'id' | 'title' | 'code' | 'type' | 'discount' | 'discountUnit'>;
}

interface OfferState {
  offers: Offer[];
  selectedOffer: Offer | null;
  appliedOffer: ApplyOfferResponse | null;
  loading: boolean;
  error: string | null;

  fetchOffers: (featured?: boolean, limit?: number) => Promise<void>;
  fetchOfferByCode: (code: string, rideId?: string, userId?: string) => Promise<void>;
  applyOffer: (code: string, rideId: string, amount: number, userId?: string) => Promise<void>;
  fetchUserAvailableOffers: () => Promise<void>;
}

// ----------------- Store -----------------
export const useOfferStore = create<OfferState>((set) => ({
  offers: [],
  selectedOffer: null,
  appliedOffer: null,
  loading: false,
  error: null,

  fetchOffers: async (featured = false, limit = 10) => {
    set({ loading: true, error: null });
    try {
      const res = await axios.get(`/api/offers`, {
        params: { featured, limit }
      });
      set({ offers: res.data.data, loading: false });
    } catch (error: any) {
      set({ error: error.response?.data?.message || 'Failed to fetch offers', loading: false });
    }
  },

  fetchOfferByCode: async (code, rideId, userId) => {
    set({ loading: true, error: null });
    try {
      const res = await axios.get(`/api/offers/${code}`, {
        params: { rideId, userId }
      });
      set({ selectedOffer: res.data.data, loading: false });
    } catch (error: any) {
      set({ error: error.response?.data?.message || 'Offer not found', loading: false });
    }
  },

  applyOffer: async (code, rideId, amount, userId) => {
    set({ loading: true, error: null });
    try {
      const res = await axios.post(`/api/offers/${code}/apply`, {
        rideId,
        amount,
        userId
      });
      set({ appliedOffer: res.data.data, loading: false });
    } catch (error: any) {
      set({ error: error.response?.data?.message || 'Failed to apply offer', loading: false });
    }
  },

  fetchUserAvailableOffers: async () => {
    set({ loading: true, error: null });
    try {
      const res = await axios.get(`/api/offers/user/available`);
      set({ offers: res.data.data, loading: false });
    } catch (error: any) {
      set({ error: error.response?.data?.message || 'Failed to fetch available offers', loading: false });
    }
  }
}));
