import type { ReactNode } from 'react'
import { Inbox, AlertTriangle, Loader2 } from 'lucide-react'

function Wrap({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-40 flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-slate-200 bg-white/50 px-4 py-12 text-center">
      {children}
    </div>
  )
}

export function LoadingState({ label = 'Carregando…' }: { label?: string }) {
  return (
    <div role="status" aria-live="polite">
      <Wrap>
        <Loader2 size={24} className="animate-spin text-brand-500" />
        <p className="text-sm text-slate-500">{label}</p>
      </Wrap>
    </div>
  )
}

export function ErrorState({ label = 'Não foi possível carregar os dados.' }: { label?: string }) {
  return (
    <div role="alert">
      <Wrap>
        <AlertTriangle size={24} className="text-amber-500" />
        <p className="text-sm text-slate-500">{label}</p>
      </Wrap>
    </div>
  )
}

export function EmptyState({
  label = 'Nada por aqui ainda.',
  action,
}: {
  label?: string
  action?: ReactNode
}) {
  return (
    <Wrap>
      <Inbox size={24} className="text-slate-300" />
      <p className="text-sm text-slate-500">{label}</p>
      {action}
    </Wrap>
  )
}
