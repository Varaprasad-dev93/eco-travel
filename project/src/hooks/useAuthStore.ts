// useAuthStore.ts
import { create } from 'zustand'
import axios from 'axios'

interface User {
  _id: string
  name: string
  email: string
  role: string
  isActive: boolean
  emailVerified: boolean
  avatarUrl?: string
  phone?: string
  dateOfBirth?: string
  location?: string
  bio?: string
  preferences?: Record<string, unknown>
  lastLogin?: string
}

interface AuthState {
  user: User | null
  token: string | null
  loading: boolean
  error: string | null

  register: (name: string, email: string, password: string) => Promise<void>
  login: (email: string, password: string) => Promise<void>
  socialLogin: (
    provider: 'facebook' | 'instagram',
    accessToken: string,
    profile: { id: string; name: string; email: string; picture?: string }
  ) => Promise<void>
  getProfile: () => Promise<void>
  updateProfile: (data: Partial<User>) => Promise<void>
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>
  logout: () => void
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  token: localStorage.getItem('token'),
  loading: false,
  error: null,

  register: async (name, email, password) => {
    set({ loading: true, error: null })
    try {
      const res = await axios.post('/api/auth/register', { name, email, password })
      const { token, user } = res.data.data
      localStorage.setItem('token', token)
      set({ user, token, loading: false })
    } catch (err: any) {
      set({ error: err.response?.data?.message || 'Registration failed', loading: false })
    }
  },

  login: async (email, password) => {
    set({ loading: true, error: null })
    try {
      const res = await axios.post('/api/auth/login', { email, password })
      const { token, user } = res.data.data
      localStorage.setItem('token', token)
      set({ user, token, loading: false })
    } catch (err: any) {
      set({ error: err.response?.data?.message || 'Login failed', loading: false })
    }
  },

  socialLogin: async (provider, accessToken, profile) => {
    set({ loading: true, error: null })
    try {
      const res = await axios.post('/api/auth/social-login', { provider, accessToken, profile })
      const { token, user } = res.data.data
      localStorage.setItem('token', token)
      set({ user, token, loading: false })
    } catch (err: any) {
      set({ error: err.response?.data?.message || 'Social login failed', loading: false })
    }
  },

  getProfile: async () => {
    set({ loading: true, error: null })
    try {
      const token = get().token
      if (!token) throw new Error('Not authenticated')

      const res = await axios.get('/api/auth/me', {
        headers: { Authorization: `Bearer ${token}` }
      })
      set({ user: res.data.data.user, loading: false })
    } catch (err: any) {
      set({ error: err.response?.data?.message || 'Failed to fetch profile', loading: false })
    }
  },

  updateProfile: async (data) => {
    set({ loading: true, error: null })
    try {
      const token = get().token
      if (!token) throw new Error('Not authenticated')

      const res = await axios.put('/api/auth/profile', data, {
        headers: { Authorization: `Bearer ${token}` }
      })
      set({ user: res.data.data.user, loading: false })
    } catch (err: any) {
      set({ error: err.response?.data?.message || 'Failed to update profile', loading: false })
    }
  },

  changePassword: async (currentPassword, newPassword) => {
    set({ loading: true, error: null })
    try {
      const token = get().token
      if (!token) throw new Error('Not authenticated')

      await axios.post(
        '/api/auth/change-password',
        { currentPassword, newPassword },
        { headers: { Authorization: `Bearer ${token}` } }
      )
      set({ loading: false })
    } catch (err: any) {
      set({ error: err.response?.data?.message || 'Failed to change password', loading: false })
    }
  },

  logout: () => {
    localStorage.removeItem('token')
    set({ user: null, token: null })
  }
}))
