import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { User } from '@/domain/types'

interface SessionState {
  user: User | null
  setUser: (user: User | null) => void
  logout: () => void
}

export const useSession = create<SessionState>()(
  persist(
    (set) => ({
      user: null,
      setUser: (user) => set({ user }),
      logout: () => set({ user: null }),
    }),
    { name: 'validai-session' },
  ),
)
