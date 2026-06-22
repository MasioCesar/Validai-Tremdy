import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { useSession } from '@/store/session'
import type { Role } from '@/domain/types'

/** Protege rotas por papel. Logado sem permissão volta ao Dashboard. */
export function RequireRole({ roles, children }: { roles: Role[]; children: ReactNode }) {
  const user = useSession((s) => s.user)
  if (!user) return <Navigate to="/login" replace />
  if (!roles.includes(user.role)) return <Navigate to="/" replace />
  return <>{children}</>
}
