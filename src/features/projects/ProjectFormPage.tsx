import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Save } from 'lucide-react'
import { PageHeader } from '@/components/ui/PageHeader'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Field, Input, Select, Textarea } from '@/components/ui/Field'
import { Badge } from '@/components/ui/Badge'
import { LoadingState } from '@/components/ui/StateBlock'
import { useCreateProject, useCriteria, useProject, useUpdateProject } from '@/hooks/useData'
import { toast } from '@/store/toast'
import type { ProjectStage } from '@/domain/types'
import { DIMENSIONS, DIMENSION_LABELS, STAGE_LABELS } from '@/domain/types'

interface FormValues {
  name: string
  description: string
  team: string
  sector: string
  stage: ProjectStage
  scores: Record<string, number>
}

export function ProjectFormPage() {
  const { id } = useParams()
  const isEdit = !!id
  const navigate = useNavigate()
  const { data: criteria = [] } = useCriteria()
  const { data: project, isLoading } = useProject(id)
  const createProject = useCreateProject()
  const updateProject = useUpdateProject()

  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormValues>({
    defaultValues: { stage: 'mvp', scores: {} },
  })

  useEffect(() => {
    if (project) {
      reset({
        name: project.name,
        description: project.description,
        team: project.team,
        sector: project.sector,
        stage: project.stage,
        scores: project.scores,
      })
    }
  }, [project, reset])

  const onSubmit = handleSubmit(async (values) => {
    const scores: Record<string, number> = {}
    for (const c of criteria) scores[c.id] = Number(values.scores?.[c.id] ?? 5)
    const payload = {
      name: values.name,
      description: values.description,
      team: values.team,
      sector: values.sector,
      stage: values.stage,
      scores,
    }
    try {
      if (isEdit) {
        await updateProject.mutateAsync({ id: id as string, input: payload })
        toast.success('Projeto atualizado.')
      } else {
        await createProject.mutateAsync(payload)
        toast.success('Projeto criado.')
      }
      navigate('/projetos')
    } catch {
      toast.error('Erro ao salvar o projeto.')
    }
  })

  const pending = createProject.isPending || updateProject.isPending

  if (isEdit && isLoading) return <LoadingState label="Carregando projeto…" />

  return (
    <div className="mx-auto max-w-3xl">
      <button
        onClick={() => navigate(-1)}
        className="mb-4 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-700"
      >
        <ArrowLeft size={16} /> Voltar
      </button>

      <PageHeader
        title={isEdit ? 'Editar projeto' : 'Novo projeto'}
        description="Formulário dinâmico — os critérios são carregados da configuração do sistema."
      />

      <form onSubmit={onSubmit} className="space-y-6">
        <Card>
          <CardHeader title="Dados do negócio" />
          <CardBody className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Field label="Nome do projeto">
                <Input {...register('name', { required: true })} placeholder="Ex.: AgroSense" />
                {errors.name && <p className="mt-1 text-xs text-red-500">Obrigatório</p>}
              </Field>
            </div>
            <div className="sm:col-span-2">
              <Field label="Descrição">
                <Textarea {...register('description')} placeholder="O que o negócio faz, em uma frase." />
              </Field>
            </div>
            <Field label="Setor">
              <Input {...register('sector')} placeholder="Ex.: AgroTech" />
            </Field>
            <Field label="Estágio">
              <Select {...register('stage')}>
                {(Object.keys(STAGE_LABELS) as ProjectStage[]).map((s) => (
                  <option key={s} value={s}>{STAGE_LABELS[s]}</option>
                ))}
              </Select>
            </Field>
            <div className="sm:col-span-2">
              <Field label="Equipe">
                <Input {...register('team')} placeholder="Composição do time" />
              </Field>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader
            title="Notas por critério"
            subtitle="Escala 1 a 9. Estes valores alimentam o motor TOPSIS."
          />
          <CardBody className="space-y-5">
            {DIMENSIONS.map((dim) => {
              const dimCriteria = criteria.filter((c) => c.dimension === dim)
              if (dimCriteria.length === 0) return null
              return (
                <div key={dim}>
                  <div className="mb-2 flex items-center gap-2">
                    <Badge tone="brand">{DIMENSION_LABELS[dim]}</Badge>
                  </div>
                  <div className="space-y-3">
                    {dimCriteria.map((c) => (
                      <div key={c.id} className="flex items-center gap-3">
                        <label className="flex-1 text-sm text-slate-700">
                          {c.name}
                          {c.direction === 'cost' && (
                            <span className="ml-1 text-xs text-amber-600">(custo)</span>
                          )}
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={c.max}
                          defaultValue={5}
                          {...register(`scores.${c.id}`, { valueAsNumber: true })}
                          className="w-20 rounded-lg border border-slate-300 px-3 py-1.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )
            })}
          </CardBody>
        </Card>

        <div className="flex justify-end gap-3">
          <Button type="button" variant="ghost" onClick={() => navigate('/projetos')}>
            Cancelar
          </Button>
          <Button type="submit" disabled={pending}>
            <Save size={18} />
            {pending ? 'Salvando…' : 'Salvar projeto'}
          </Button>
        </div>
      </form>
    </div>
  )
}
