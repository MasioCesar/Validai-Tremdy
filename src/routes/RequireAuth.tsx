import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { useSession } from '@/store/session'

export function RequireAuth({ children }: { children: ReactNode }) {
  const user = useSession((s) => s.user)
  if (!user) return <Navigate to="/login" replace />
  return <>{children}</>
}
