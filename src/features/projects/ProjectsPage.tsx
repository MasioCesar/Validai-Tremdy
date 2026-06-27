import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Plus, Pencil, Trash2, Eye } from 'lucide-react'
import { PageHeader } from '@/components/ui/PageHeader'
import { Card, CardBody } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/StateBlock'
import { useDeleteProject, useProjects } from '@/hooks/useData'
import { usePermissions } from '@/hooks/usePermissions'
import { toast } from '@/store/toast'
import type { Project } from '@/domain/types'
import { STAGE_LABELS } from '@/domain/types'

export function ProjectsPage() {
  const navigate = useNavigate()
  const { data: projects = [], isLoading, isError } = useProjects()
  const deleteProject = useDeleteProject()
  const { canWriteProjects } = usePermissions()
  const [target, setTarget] = useState<Project | null>(null)

  const handleDelete = async () => {
    if (!target) return
    try {
      await deleteProject.mutateAsync(target.id)
      toast.success('Projeto excluído.')
    } catch {
      toast.error('Erro ao excluir.')
    } finally {
      setTarget(null)
    }
  }

  const newButton = canWriteProjects ? (
    <Link to="/projetos/novo">
      <Button><Plus size={18} /> Novo projeto</Button>
    </Link>
  ) : null

  return (
    <div>
      <PageHeader
        title="Projetos"
        description="Negócios inovadores cadastrados para avaliação."
        action={newButton}
      />

      {isLoading ? (
        <LoadingState />
      ) : isError ? (
        <ErrorState />
      ) : projects.length === 0 ? (
        <EmptyState label="Nenhum projeto cadastrado ainda." action={newButton} />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {projects.map((p) => (
            <Card key={p.id} className="flex flex-col transition-shadow hover:shadow-md">
              <CardBody className="flex flex-1 flex-col">
                <div className="mb-2 flex items-center justify-between">
                  <button
                    onClick={() => navigate(`/projetos/${p.id}`)}
                    className="rounded text-left font-semibold text-slate-900 hover:text-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300"
                  >
                    {p.name}
                  </button>
                  <Badge tone="brand">{STAGE_LABELS[p.stage]}</Badge>
                </div>
                <p className="mb-3 flex-1 text-sm text-slate-500">{p.description}</p>
                <div className="mb-3 flex items-center justify-between text-xs text-slate-400">
                  <span>{p.sector}</span>
                  <span>{p.createdAt}</span>
                </div>
                <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-3">
                  <Button size="sm" variant="ghost" onClick={() => navigate(`/projetos/${p.id}`)}>
                    <Eye size={15} /> Ver
                  </Button>
                  {canWriteProjects && (
                    <>
                      <Button size="sm" variant="ghost" onClick={() => navigate(`/projetos/${p.id}/editar`)}>
                        <Pencil size={15} /> Editar
                      </Button>
                      <Button size="sm" variant="ghost" className="ml-auto text-red-500 hover:bg-red-50" onClick={() => setTarget(p)} aria-label={`Excluir ${p.name}`}>
                        <Trash2 size={15} />
                      </Button>
                    </>
                  )}
                </div>
              </CardBody>
            </Card>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={!!target}
        title="Excluir projeto"
        message={`Tem certeza que deseja excluir "${target?.name}"? Esta ação não pode ser desfeita.`}
        confirmLabel="Excluir"
        loading={deleteProject.isPending}
        onConfirm={handleDelete}
        onClose={() => setTarget(null)}
      />
    </div>
  )
}
