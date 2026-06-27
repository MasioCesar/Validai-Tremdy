import { useEffect, useState } from 'react'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { Field, Input, Select } from '@/components/ui/Field'
import { useCreateCriterion, useUpdateCriterion } from '@/hooks/useData'
import { toast } from '@/store/toast'
import type { Criterion, Dimension, Direction } from '@/domain/types'
import { DIMENSIONS, DIMENSION_LABELS } from '@/domain/types'

const EMPTY = {
  name: '',
  dimension: 'TRL' as Dimension,
  direction: 'benefit' as Direction,
  max: 9,
  weight: 0,
}

export function CriterionFormModal({
  open,
  initial,
  onClose,
}: {
  open: boolean
  initial: Criterion | null
  onClose: () => void
}) {
  const [form, setForm] = useState(EMPTY)
  const createCriterion = useCreateCriterion()
  const updateCriterion = useUpdateCriterion()

  useEffect(() => {
    setForm(
      initial
        ? {
            name: initial.name,
            dimension: initial.dimension,
            direction: initial.direction,
            max: initial.max,
            weight: initial.weight,
          }
        : EMPTY,
    )
  }, [initial, open])

  const save = async () => {
    if (!form.name.trim()) {
      toast.error('Informe o nome do critério.')
      return
    }
    try {
      if (initial) {
        await updateCriterion.mutateAsync({ id: initial.id, input: form })
        toast.success('Critério atualizado.')
      } else {
        await createCriterion.mutateAsync(form)
        toast.success('Critério criado.')
      }
      onClose()
    } catch {
      toast.error('Erro ao salvar critério.')
    }
  }

  const pending = createCriterion.isPending || updateCriterion.isPending

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initial ? 'Editar critério' : 'Novo critério'}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancelar</Button>
          <Button onClick={save} disabled={pending}>{pending ? 'Salvando…' : 'Salvar'}</Button>
        </>
      }
    >
      <div className="space-y-4">
        <Field label="Nome do critério">
          <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </Field>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Dimensão">
            <Select
              value={form.dimension}
              onChange={(e) => setForm({ ...form, dimension: e.target.value as Dimension })}
            >
              {DIMENSIONS.map((d) => (
                <option key={d} value={d}>{DIMENSION_LABELS[d]}</option>
              ))}
            </Select>
          </Field>
          <Field label="Sentido">
            <Select
              value={form.direction}
              onChange={(e) => setForm({ ...form, direction: e.target.value as Direction })}
            >
              <option value="benefit">Benefício (maior = melhor)</option>
              <option value="cost">Custo (menor = melhor)</option>
            </Select>
          </Field>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Escala máxima">
            <Input
              type="number"
              min={1}
              value={form.max}
              onChange={(e) => setForm({ ...form, max: Number(e.target.value) })}
            />
          </Field>
          <Field label="Peso manual (0–1)" hint="Opcional — sobrescrito pela elicitação AHP">
            <Input
              type="number"
              min={0}
              max={1}
              step={0.05}
              value={form.weight}
              onChange={(e) => setForm({ ...form, weight: Number(e.target.value) })}
            />
          </Field>
        </div>
      </div>
    </Modal>
  )
}
