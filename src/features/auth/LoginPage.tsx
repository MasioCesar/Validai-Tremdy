import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ShieldCheck } from 'lucide-react'
import { api } from '@/services/api/client'
import { useSession } from '@/store/session'
import { mockUsers } from '@/services/mock/data'
import { ROLE_LABELS } from '@/domain/types'
import { Button } from '@/components/ui/Button'
import { Field, Input } from '@/components/ui/Field'

export function LoginPage() {
  const [email, setEmail] = useState('ana@tremdy.com')
  const [loading, setLoading] = useState(false)
  const setUser = useSession((s) => s.setUser)
  const navigate = useNavigate()

  const signIn = async (withEmail: string) => {
    setLoading(true)
    const user = await api.login(withEmail)
    setUser(user)
    setLoading(false)
    navigate('/')
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f6f8fd] p-4">
      <div className="w-full max-w-md">
        <div className="mb-6 flex flex-col items-center text-center">
          <img src="/logo.svg" alt="Tremdy" className="h-16 w-16 rounded-full" />
          <h1 className="mt-4 text-2xl font-bold text-slate-900">Validaí</h1>
          <p className="mt-1 text-sm text-slate-500">
            Apoio à decisão para seleção de negócios inovadores
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <form
            onSubmit={(e) => {
              e.preventDefault()
              signIn(email)
            }}
            className="space-y-4"
          >
            <Field label="E-mail institucional">
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="voce@instituicao.br"
                autoComplete="email"
              />
            </Field>
            <Button type="submit" className="w-full" disabled={loading}>
              <ShieldCheck size={18} />
              {loading ? 'Entrando…' : 'Entrar'}
            </Button>
          </form>

          <div className="mt-6 border-t border-slate-100 pt-4">
            <p className="mb-2 text-center text-xs font-medium uppercase tracking-wide text-slate-400">
              Acesso rápido (demo)
            </p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              {mockUsers.map((u) => (
                <button
                  key={u.id}
                  onClick={() => signIn(u.email)}
                  disabled={loading}
                  className="rounded-lg border border-slate-200 px-2 py-2 text-xs font-medium text-slate-600 transition-colors hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300"
                >
                  {ROLE_LABELS[u.role]}
                </button>
              ))}
            </div>
          </div>
        </div>

        <p className="mt-4 text-center text-xs text-slate-400">
          Protótipo MT3 · dados mockados
        </p>
      </div>
    </div>
  )
}
