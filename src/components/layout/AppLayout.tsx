import { useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  FolderKanban,
  SlidersHorizontal,
  Settings,
  LogOut,
  MessageSquare,
} from 'lucide-react'
import type { Role } from '@/domain/types'
import { ROLE_LABELS } from '@/domain/types'
import { useSession } from '@/store/session'
import { dataSource } from '@/services/api/client'
import { cn } from '@/lib/cn'
import { Button } from '@/components/ui/Button'
import { FeedbackModal } from '@/features/feedback/FeedbackModal'

interface NavItem {
  to: string
  label: string
  icon: typeof LayoutDashboard
  roles: Role[]
}

const NAV: NavItem[] = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, roles: ['admin', 'avaliador', 'gestor'] },
  { to: '/projetos', label: 'Projetos', icon: FolderKanban, roles: ['admin', 'avaliador', 'gestor'] },
  { to: '/avaliacao', label: 'Avaliação', icon: SlidersHorizontal, roles: ['admin', 'avaliador'] },
  { to: '/admin', label: 'Administração', icon: Settings, roles: ['admin'] },
]

export function AppLayout() {
  const { user, logout } = useSession()
  const navigate = useNavigate()
  const location = useLocation()
  const [feedbackOpen, setFeedbackOpen] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const items = NAV.filter((n) => (user ? n.roles.includes(user.role) : false))

  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      <aside className="flex w-full shrink-0 flex-col border-b border-slate-200 bg-white lg:w-64 lg:border-b-0 lg:border-r">
        <div className="flex items-center gap-3 px-4 py-4 sm:px-5 lg:py-5">
          <img src="/logo.svg" alt="Tremdy" className="h-9 w-9 rounded-full" />
          <div className="min-w-0">
            <p className="text-lg font-bold leading-none text-slate-900">Validaí</p>
            <p className="text-xs text-slate-400">Tremdy · GEDAI/UFAL</p>
          </div>
        </div>

        <nav className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-1 lg:flex-col lg:space-y-1 lg:overflow-visible lg:py-2" aria-label="Navegação principal">
          {items.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                cn(
                  'flex shrink-0 items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300',
                  isActive
                    ? 'bg-brand-50 text-brand-700'
                    : 'text-slate-600 hover:bg-slate-100',
                )
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-slate-100 p-3 text-xs text-slate-400">
          Fonte de dados:{' '}
          <span className="font-medium text-amber-600">
            {dataSource === 'mock' ? 'mockada (protótipo)' : 'API'}
          </span>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col bg-[#f6f8fd]">
        <header className="flex flex-col gap-3 border-b border-slate-200 bg-white px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <h1 className="text-sm font-medium text-slate-500">
            Sistema de Suporte à Decisão para seleção de negócios inovadores
          </h1>
          <div className="flex flex-wrap items-center gap-3 sm:justify-end">
            <Button size="sm" variant="secondary" onClick={() => setFeedbackOpen(true)}>
              <MessageSquare size={15} /> Avaliar tela
            </Button>
            {user && (
              <div className="text-left sm:text-right">
                <p className="text-sm font-medium text-slate-800">{user.name}</p>
                <p className="text-xs text-brand-600">{ROLE_LABELS[user.role]}</p>
              </div>
            )}
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-600 text-sm font-semibold text-white">
              {user?.name.charAt(0)}
            </div>
            <button
              onClick={handleLogout}
              className="rounded-md text-slate-400 transition-colors hover:text-red-500"
              aria-label="Sair"
            >
              <LogOut size={18} />
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
      <FeedbackModal
        open={feedbackOpen}
        page={location.pathname}
        onClose={() => setFeedbackOpen(false)}
      />
    </div>
  )
}
