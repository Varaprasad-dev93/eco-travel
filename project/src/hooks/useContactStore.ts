// store/contactStore.ts
import { create } from "zustand"
import { devtools } from "zustand/middleware"
import axios from "axios"


export interface ContactMessagePayload {
  name: string
  email: string
  subject: string
  message: string
  type?: "general" | "support" | "partnership" | "feedback"
}

export interface ContactMessageResponse {
  id: string
  reference: string
  estimatedResponse: string
}

export interface ContactType {
  value: string
  label: string
  description: string
  estimatedResponse: string
  icon: string
}

export interface FAQ {
  id: number
  category: string
  question: string
  answer: string
  popularity: number
}

export interface FAQMeta {
  total: number
  categories: { value: string; label: string; count: number }[]
  filters: { category: string }
}

export interface ContactStats {
  totalMessages: number
  resolved: number
  pending: number
  averageResponseHours: number
  messageTypes: { type: string; count: number }[]
}

export interface OfficeHours {
  weekdays: {
    days: string
    hours: string
    timezone: string
  }
  weekends: {
    days: string
    hours: string
    note: string
  }
}

export interface ContactMethod {
  method: string
  value: string
  description: string
  responseTime: string
}

export interface ContactAddress {
  street: string
  city: string
  state: string
  zipCode: string
  country: string
}

export interface SocialMedia {
  platform: string
  url: string
  handle: string
}

export interface OfficeHoursResponse {
  officeHours: OfficeHours
  contactMethods: ContactMethod[]
  address: ContactAddress
  socialMedia: SocialMedia[]
}

// ----------- Store State -----------

interface ContactStoreState {
  types: ContactType[]
  faqs: FAQ[]
  faqMeta?: FAQMeta
  stats?: ContactStats
  officeHours?: OfficeHoursResponse
  loading: boolean
  error?: string

  fetchContactTypes: () => Promise<void>
  fetchFAQs: (category?: string, limit?: number) => Promise<void>
  fetchStats: () => Promise<void>
  fetchOfficeHours: () => Promise<void>
  submitContactForm: (payload: ContactMessagePayload) => Promise<ContactMessageResponse | null>
}

// ----------- Zustand Store -----------

export const useContactStore = create<ContactStoreState>()(
  devtools((set) => ({
    types: [],
    faqs: [],
    loading: false,
    error: undefined,

    fetchContactTypes: async () => {
      set({ loading: true, error: undefined })
      try {
        const res = await axios.get<{ success: boolean; data: ContactType[] }>("/api/contact/types")
        set({ types: res.data.data, loading: false })
      } catch (err: any) {
        set({ error: err.message, loading: false })
      }
    },

    fetchFAQs: async (category?: string, limit: number = 10) => {
      set({ loading: true, error: undefined })
      try {
        const res = await axios.get<{ success: boolean; data: FAQ[]; meta: FAQMeta }>("/api/contact/faq", {
          params: { category, limit }
        })
        set({ faqs: res.data.data, faqMeta: res.data.meta, loading: false })
      } catch (err: any) {
        set({ error: err.message, loading: false })
      }
    },

    fetchStats: async () => {
      set({ loading: true, error: undefined })
      try {
        const res = await axios.get<{ success: boolean; data: ContactStats }>("/api/contact/stats")
        set({ stats: res.data.data, loading: false })
      } catch (err: any) {
        set({ error: err.message, loading: false })
      }
    },

    fetchOfficeHours: async () => {
      set({ loading: true, error: undefined })
      try {
        const res = await axios.get<{ success: boolean; data: OfficeHoursResponse }>("/api/contact/office-hours")
        set({ officeHours: res.data.data, loading: false })
      } catch (err: any) {
        set({ error: err.message, loading: false })
      }
    },

    submitContactForm: async (payload: ContactMessagePayload) => {
      set({ loading: true, error: undefined })
      try {
        const res = await axios.post<{ success: boolean; data: ContactMessageResponse }>("/api/contact", payload)
        set({ loading: false })
        return res.data.data
      } catch (err: any) {
        set({ error: err.message, loading: false })
        return null
      }
    }
  }))
)
