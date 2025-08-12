import { create } from 'zustand'
import axios from 'axios'

/* =========================
   Partner Models
========================= */

interface PartnerLocation {
  city?: string
  country?: string
  address?: string
  coordinates?: { lat: number; lng: number } | null
}

interface PartnerCertification {
  type?: string
  body?: string
  date?: string
  expires?: string
}

interface PartnerStats {
  totalRides: number
  averageRating: number
  totalReviews: number
}

export interface Partner {
  id: string
  name: string
  slug: string
  description?: string
  logo?: string
  website?: string
  location: PartnerLocation
  certification: PartnerCertification
  ecoScore?: number
  services?: string[]
  vehicleTypes?: string[]
  stats: PartnerStats
  isVerified: boolean
}

export interface Ride {
  id: string
  title: string
  description: string
  price: number
  type?: string
  category?: string
  duration?: number
  capacity?: number
  ecoScore?: number
  rating: number
  reviews: number
  image?: string
  isFeatured: boolean
}

export interface Review {
  id: string
  rating: number
  comment: string
  title?: string
  rideDate?: string
  createdAt: string
  user: { name: string; avatar?: string }
  ride: { title: string }
  verifiedBooking: boolean
}

interface PartnerMeta {
  total: number
  page: number
  limit: number
  totalPages: number
}

interface PartnerStatsOverview {
  totalPartners: number
  totalRides: number
  averageEcoScore: number
  certificationTypes: { type: string; count: number }[]
  topCities: { city: string; count: number }[]
}

/* =========================
   User Models
========================= */

export interface User {
  id: string
  name: string
  phone?: string
  dateOfBirth?: string
  preferences?: Record<string, any>
  avatarUrl?: string
  createdAt: string
  isActive: boolean
}

export interface Profile {
  userId: string
  bio?: string
  avatar?: string
  coverImage?: string
  location?: Record<string, any>
  interests?: string[]
  travelPreferences?: string[]
  socialLinks?: Record<string, string>
  privacy?: {
    showProfile?: boolean
    showStats?: boolean
    showLocation?: boolean
  }
  stats?: Record<string, any>
  verification?: Record<string, any>
}

export interface EcoStats {
  userId: string
  period: string
  transportation: {
    totalCarbonSaved: number
    totalRides: number
  }
  environmental: {
    carbonOffset: number
  }
}

export type FriendshipStatus = 'pending' | 'accepted' | 'declined' | null

/* =========================
   Store Interface
========================= */

interface AppStore {
  // Partner data
  partners: Partner[]
  meta?: PartnerMeta
  singlePartner?: Partner & { rides: Ride[]; recentReviews: Review[] }
  statsOverview?: PartnerStatsOverview
  searchResults: Partner[]

  // User data
  currentUser?: User
  currentProfile?: Profile
  currentEcoStats?: EcoStats
  publicUser?: User
  publicProfile?: Partial<Profile>
  publicEcoStats?: Partial<EcoStats>
  friendshipStatus?: FriendshipStatus
  isOwnProfile?: boolean

  // UI state
  loading: boolean
  error?: string

  // Partner actions
  fetchPartners: (params?: Record<string, any>) => Promise<void>
  fetchSinglePartner: (slug: string) => Promise<void>
  fetchStatsOverview: () => Promise<void>
  searchPartners: (query: string) => Promise<void>

  // User actions
  fetchCurrentUserProfile: () => Promise<void>
  updateUserProfile: (data: Partial<User & Profile>) => Promise<void>
  fetchPublicUserProfile: (id: string) => Promise<void>
}

/* =========================
   Store Implementation
========================= */

export const useAppStore = create<AppStore>((set) => ({
  partners: [],
  searchResults: [],
  loading: false,

  /* ----- Partner actions ----- */

  fetchPartners: async (params) => {
    set({ loading: true, error: undefined })
    try {
      const res = await axios.get('/api/partners', { params })
      set({
        partners: res.data.data,
        meta: res.data.meta,
        loading: false,
      })
    } catch (err: any) {
      set({ error: err.message, loading: false })
    }
  },

  fetchSinglePartner: async (slug) => {
    set({ loading: true, error: undefined })
    try {
      const res = await axios.get(`/api/partners/${slug}`)
      set({ singlePartner: res.data.data, loading: false })
    } catch (err: any) {
      set({ error: err.message, loading: false })
    }
  },

  fetchStatsOverview: async () => {
    set({ loading: true, error: undefined })
    try {
      const res = await axios.get('/api/partners/stats/overview')
      set({ statsOverview: res.data.data, loading: false })
    } catch (err: any) {
      set({ error: err.message, loading: false })
    }
  },

  searchPartners: async (query) => {
    if (!query || query.length < 2) {
      set({ searchResults: [] })
      return
    }
    set({ loading: true, error: undefined })
    try {
      const res = await axios.get('/api/partners/search', { params: { q: query } })
      set({ searchResults: res.data.data, loading: false })
    } catch (err: any) {
      set({ error: err.message, loading: false })
    }
  },

  /* ----- User actions ----- */

  fetchCurrentUserProfile: async () => {
    set({ loading: true, error: undefined })
    try {
      const res = await axios.get('/api/user/profile')
      set({
        currentUser: res.data.data.user,
        currentProfile: res.data.data.profile,
        currentEcoStats: res.data.data.ecoStats,
        loading: false,
      })
    } catch (err: any) {
      set({ error: err.message, loading: false })
    }
  },

  updateUserProfile: async (data) => {
    set({ loading: true, error: undefined })
    try {
      const res = await axios.put('/api/user/profile', data)
      set({
        currentUser: res.data.data.user,
        currentProfile: res.data.data.profile,
        loading: false,
      })
    } catch (err: any) {
      set({ error: err.message, loading: false })
    }
  },

  fetchPublicUserProfile: async (id) => {
    set({ loading: true, error: undefined })
    try {
      const res = await axios.get(`/api/user/${id}`)
      set({
        publicUser: res.data.data.user,
        publicProfile: res.data.data.profile,
        publicEcoStats: res.data.data.ecoStats,
        friendshipStatus: res.data.data.friendshipStatus,
        isOwnProfile: res.data.data.isOwnProfile,
        loading: false,
      })
    } catch (err: any) {
      set({ error: err.message, loading: false })
    }
  },
}))
