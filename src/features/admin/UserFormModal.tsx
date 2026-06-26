import { useEffect, useState } from 'react'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { Field, Input, Select } from '@/components/ui/Field'
import { useCreateUser, useUpdateUser } from '@/hooks/useData'
import { toast } from '@/store/toast'
import type { Role, User } from '@/domain/types'
import { ROLE_LABELS } from '@/domain/types'

const EMPTY = { name: '', email: '', role: 'avaliador' as Role }

export function UserFormModal({
  open,
  initial,
  onClose,
}: {
  open: boolean
  initial: User | null
  onClose: () => void
}) {
  const [form, setForm] = useState(EMPTY)
  const createUser = useCreateUser()
  const updateUser = useUpdateUser()

  useEffect(() => {
    setForm(initial ? { name: initial.name, email: initial.email, role: initial.role } : EMPTY)
  }, [initial, open])

  const save = async () => {
    if (!form.name.trim() || !form.email.trim()) {
      toast.error('Preencha nome e e-mail.')
      return
    }
    try {
      if (initial) {
        await updateUser.mutateAsync({ id: initial.id, input: form })
        toast.success('Usuário atualizado.')
      } else {
        await createUser.mutateAsync(form)
        toast.success('Usuário criado.')
      }
      onClose()
    } catch {
      toast.error('Erro ao salvar usuário.')
    }
  }

  const pending = createUser.isPending || updateUser.isPending

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initial ? 'Editar usuário' : 'Novo usuário'}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancelar</Button>
          <Button onClick={save} disabled={pending}>{pending ? 'Salvando…' : 'Salvar'}</Button>
        </>
      }
    >
      <div className="space-y-4">
        <Field label="Nome">
          <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} autoComplete="name" />
        </Field>
        <Field label="E-mail">
          <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} autoComplete="email" />
        </Field>
        <Field label="Papel">
          <Select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as Role })}>
            {(Object.keys(ROLE_LABELS) as Role[]).map((r) => (
              <option key={r} value={r}>{ROLE_LABELS[r]}</option>
            ))}
          </Select>
        </Field>
      </div>
    </Modal>
  )
}
