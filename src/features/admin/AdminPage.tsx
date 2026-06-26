import { useState } from 'react'
import type { ReactNode } from 'react'
import { MessageSquare, Plus, Pencil, Trash2 } from 'lucide-react'
import { PageHeader } from '@/components/ui/PageHeader'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/StateBlock'
import { UserFormModal } from '@/features/admin/UserFormModal'
import { CriterionFormModal } from '@/features/admin/CriterionFormModal'
import {
  useCriteria,
  useDeleteCriterion,
  useDeleteUser,
  useUsabilityFeedback,
  useUsers,
} from '@/hooks/useData'
import { toast } from '@/store/toast'
import { DIMENSION_LABELS, ROLE_LABELS } from '@/domain/types'
import type { Criterion, Role, User } from '@/domain/types'

const roleTone: Record<Role, 'brand' | 'green' | 'slate'> = {
  admin: 'brand',
  avaliador: 'green',
  gestor: 'slate',
}

function IconBtn({ onClick, danger, label, children }: { onClick: () => void; danger?: boolean; label: string; children: ReactNode }) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      className={`rounded-md p-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300 ${danger ? 'text-slate-400 hover:bg-red-50 hover:text-red-500' : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700'}`}
    >
      {children}
    </button>
  )
}

export function AdminPage() {
  const { data: users = [], isLoading: loadingUsers, isError: usersError } = useUsers()
  const { data: criteria = [], isLoading: loadingCriteria, isError: criteriaError } = useCriteria()
  const { data: feedback = [], isLoading: loadingFeedback, isError: feedbackError } = useUsabilityFeedback()
  const deleteUser = useDeleteUser()
  const deleteCriterion = useDeleteCriterion()

  const [userModal, setUserModal] = useState<{ open: boolean; initial: User | null }>({ open: false, initial: null })
  const [critModal, setCritModal] = useState<{ open: boolean; initial: Criterion | null }>({ open: false, initial: null })
  const [delUser, setDelUser] = useState<User | null>(null)
  const [delCrit, setDelCrit] = useState<Criterion | null>(null)

  const removeUser = async () => {
    if (!delUser) return
    try {
      await deleteUser.mutateAsync(delUser.id)
      toast.success('Usuário removido.')
    } catch {
      toast.error('Erro ao remover.')
    } finally {
      setDelUser(null)
    }
  }

  const removeCrit = async () => {
    if (!delCrit) return
    try {
      await deleteCriterion.mutateAsync(delCrit.id)
      toast.success('Critério removido.')
    } catch {
      toast.error('Erro ao remover.')
    } finally {
      setDelCrit(null)
    }
  }

  return (
    <div>
      <PageHeader
        title="Administração"
        description="Gestão de usuários, papéis de acesso e critérios de avaliação."
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader
            title="Usuários & papéis (RBAC)"
            subtitle={`${users.length} usuários`}
            action={
              <Button size="sm" onClick={() => setUserModal({ open: true, initial: null })}>
                <Plus size={16} /> Novo
              </Button>
            }
          />
          <CardBody className="p-0">
            {loadingUsers ? (
              <div className="p-5"><LoadingState /></div>
            ) : usersError ? (
              <div className="p-5"><ErrorState label="Não foi possível carregar os usuários." /></div>
            ) : users.length === 0 ? (
              <div className="p-5"><EmptyState label="Nenhum usuário cadastrado." /></div>
            ) : (
              <table className="w-full text-sm">
                <tbody>
                  {users.map((u) => (
                    <tr key={u.id} className="border-b border-slate-50 last:border-0">
                      <td className="px-5 py-3">
                        <p className="font-medium text-slate-800">{u.name}</p>
                        <p className="text-xs text-slate-400">{u.email}</p>
                      </td>
                      <td className="px-3 py-3"><Badge tone={roleTone[u.role]}>{ROLE_LABELS[u.role]}</Badge></td>
                      <td className="px-3 py-3 text-right">
                        <div className="flex justify-end gap-1">
                          <IconBtn label="Editar" onClick={() => setUserModal({ open: true, initial: u })}><Pencil size={15} /></IconBtn>
                          <IconBtn label="Remover" danger onClick={() => setDelUser(u)}><Trash2 size={15} /></IconBtn>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHeader
            title="Critérios de avaliação"
            subtitle={`${criteria.length} critérios · 4 dimensões`}
            action={
              <Button size="sm" onClick={() => setCritModal({ open: true, initial: null })}>
                <Plus size={16} /> Novo
              </Button>
            }
          />
          <CardBody className="p-0">
            {loadingCriteria ? (
              <div className="p-5"><LoadingState /></div>
            ) : criteriaError ? (
              <div className="p-5"><ErrorState label="Não foi possível carregar os critérios." /></div>
            ) : criteria.length === 0 ? (
              <div className="p-5"><EmptyState label="Nenhum critério cadastrado." /></div>
            ) : (
              <table className="w-full text-sm">
                <tbody>
                  {criteria.map((c) => (
                    <tr key={c.id} className="border-b border-slate-50 last:border-0">
                      <td className="px-5 py-3">
                        <p className="font-medium text-slate-800">{c.name}</p>
                        <p className="text-xs text-slate-400">{DIMENSION_LABELS[c.dimension]}</p>
                      </td>
                      <td className="px-3 py-3">
                        <Badge tone={c.direction === 'benefit' ? 'green' : 'amber'}>
                          {c.direction === 'benefit' ? 'benefício' : 'custo'}
                        </Badge>
                      </td>
                      <td className="px-3 py-3 text-right">
                        <div className="flex justify-end gap-1">
                          <IconBtn label="Editar" onClick={() => setCritModal({ open: true, initial: c })}><Pencil size={15} /></IconBtn>
                          <IconBtn label="Remover" danger onClick={() => setDelCrit(c)}><Trash2 size={15} /></IconBtn>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </CardBody>
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader
          title="Feedback de usabilidade"
          subtitle={`${feedback.length} registros dos testes com usuários`}
          action={<MessageSquare size={18} className="text-slate-400" />}
        />
        <CardBody className={feedback.length === 0 || loadingFeedback || feedbackError ? '' : 'p-0'}>
          {loadingFeedback ? (
            <LoadingState />
          ) : feedbackError ? (
            <ErrorState label="Não foi possível carregar os feedbacks." />
          ) : feedback.length === 0 ? (
            <EmptyState label="Nenhum feedback registrado ainda." />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[42rem] text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-left text-xs uppercase tracking-wide text-slate-400">
                    <th className="px-5 py-2">Data</th>
                    <th className="px-3 py-2">Tela</th>
                    <th className="px-3 py-2">Usuário</th>
                    <th className="px-3 py-2">Nota</th>
                    <th className="px-3 py-2">Comentário</th>
                  </tr>
                </thead>
                <tbody>
                  {feedback.map((item) => (
                    <tr key={item.id} className="border-b border-slate-50 last:border-0">
                      <td className="px-5 py-3 text-slate-600">{item.createdAt}</td>
                      <td className="px-3 py-3 font-medium text-slate-800">{item.page}</td>
                      <td className="px-3 py-3 text-slate-600">{item.userName}</td>
                      <td className="px-3 py-3">
                        <Badge tone={item.rating >= 4 ? 'green' : item.rating === 3 ? 'amber' : 'slate'}>
                          {item.rating}/5
                        </Badge>
                      </td>
                      <td className="px-3 py-3 text-slate-700">{item.comment}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardBody>
      </Card>

      <UserFormModal open={userModal.open} initial={userModal.initial} onClose={() => setUserModal({ open: false, initial: null })} />
      <CriterionFormModal open={critModal.open} initial={critModal.initial} onClose={() => setCritModal({ open: false, initial: null })} />

      <ConfirmDialog
        open={!!delUser}
        title="Remover usuário"
        message={`Remover "${delUser?.name}"?`}
        confirmLabel="Remover"
        loading={deleteUser.isPending}
        onConfirm={removeUser}
        onClose={() => setDelUser(null)}
      />
      <ConfirmDialog
        open={!!delCrit}
        title="Remover critério"
        message={`Remover "${delCrit?.name}"? Isso afeta o cálculo do ranking.`}
        confirmLabel="Remover"
        loading={deleteCriterion.isPending}
        onConfirm={removeCrit}
        onClose={() => setDelCrit(null)}
      />
    </div>
  )
}
