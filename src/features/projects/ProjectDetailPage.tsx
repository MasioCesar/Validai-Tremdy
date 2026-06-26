import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Pencil, Trash2 } from 'lucide-react'
import { PageHeader } from '@/components/ui/PageHeader'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/StateBlock'
import { useCriteria, useDeleteProject, useProject } from '@/hooks/useData'
import { usePermissions } from '@/hooks/usePermissions'
import { toast } from '@/store/toast'
import { DIMENSIONS, DIMENSION_LABELS, STAGE_LABELS } from '@/domain/types'

export function ProjectDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { data: project, isLoading, isError } = useProject(id)
  const { data: criteria = [], isLoading: loadingCriteria, isError: criteriaError } = useCriteria()
  const deleteProject = useDeleteProject()
  const { canWriteProjects } = usePermissions()
  const [confirm, setConfirm] = useState(false)

  if (isLoading) return <LoadingState label="Carregando projeto…" />
  if (isError || !project) return <ErrorState label="Projeto não encontrado." />

  const handleDelete = async () => {
    try {
      await deleteProject.mutateAsync(project.id)
      toast.success('Projeto excluído.')
      navigate('/projetos')
    } catch {
      toast.error('Erro ao excluir.')
    }
  }

  return (
    <div className="mx-auto max-w-3xl">
      <button
        onClick={() => navigate('/projetos')}
        className="mb-4 inline-flex items-center gap-1 rounded text-sm text-slate-500 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300"
      >
        <ArrowLeft size={16} /> Voltar
      </button>

      <PageHeader
        title={project.name}
        description={project.description}
        action={
          canWriteProjects ? (
            <div className="flex flex-wrap gap-2">
              <Link to={`/projetos/${project.id}/editar`}>
                <Button variant="secondary"><Pencil size={16} /> Editar</Button>
              </Link>
              <Button variant="danger" onClick={() => setConfirm(true)}>
                <Trash2 size={16} /> Excluir
              </Button>
            </div>
          ) : undefined
        }
      />

      <Card className="mb-6">
        <CardBody className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-4">
          <div>
            <p className="text-slate-400">Setor</p>
            <p className="font-medium text-slate-800">{project.sector || '—'}</p>
          </div>
          <div>
            <p className="text-slate-400">Estágio</p>
            <Badge tone="brand">{STAGE_LABELS[project.stage]}</Badge>
          </div>
          <div className="sm:col-span-2">
            <p className="text-slate-400">Equipe</p>
            <p className="font-medium text-slate-800">{project.team || '—'}</p>
          </div>
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Notas por critério" subtitle="Valores que alimentam o motor TOPSIS" />
        <CardBody className="space-y-5">
          {loadingCriteria ? (
            <LoadingState label="Carregando critérios..." />
          ) : criteriaError ? (
            <ErrorState label="Não foi possível carregar os critérios." />
          ) : criteria.length === 0 ? (
            <EmptyState label="Nenhum critério cadastrado para este projeto." />
          ) : DIMENSIONS.map((dim) => {
            const dimCriteria = criteria.filter((c) => c.dimension === dim)
            if (dimCriteria.length === 0) return null
            return (
              <div key={dim}>
                <div className="mb-2"><Badge tone="brand">{DIMENSION_LABELS[dim]}</Badge></div>
                <div className="space-y-2">
                  {dimCriteria.map((c) => {
                    const value = project.scores[c.id] ?? 0
                    return (
                      <div key={c.id} className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
                        <span className="flex-1 text-sm text-slate-600">{c.name}</span>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 sm:w-32">
                          <div
                            className="h-full rounded-full bg-brand-500"
                            style={{ width: `${(value / c.max) * 100}%` }}
                          />
                        </div>
                        <span className="w-8 text-right text-sm font-semibold text-slate-800">{value}</span>
                      </div>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </CardBody>
      </Card>

      <ConfirmDialog
        open={confirm}
        title="Excluir projeto"
        message={`Tem certeza que deseja excluir "${project.name}"? Esta ação não pode ser desfeita.`}
        confirmLabel="Excluir"
        loading={deleteProject.isPending}
        onConfirm={handleDelete}
        onClose={() => setConfirm(false)}
      />
    </div>
  )
}
