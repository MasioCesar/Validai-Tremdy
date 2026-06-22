import { useSession } from '@/store/session'

/** Permissões de ação por papel (RBAC no nível de UI). */
export function usePermissions() {
  const role = useSession((s) => s.user?.role)
  return {
    role,
    canWriteProjects: role === 'admin' || role === 'avaliador',
    canEvaluate: role === 'admin' || role === 'avaliador',
    isAdmin: role === 'admin',
  }
}
