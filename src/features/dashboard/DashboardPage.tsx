import { useState } from 'react'
import { Trophy, FolderKanban, ListChecks, Sparkles, Download, FileText } from 'lucide-react'
import { PageHeader } from '@/components/ui/PageHeader'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/StateBlock'
import { RankingBar } from '@/components/charts/RankingBar'
import { RadarDimensions } from '@/components/charts/RadarDimensions'
import { useProjects, useCriteria, useRanking } from '@/hooks/useData'
import { exportRankingCsv, exportRankingPdf } from '@/lib/export'
import { toast } from '@/store/toast'
import { DIMENSION_LABELS } from '@/domain/types'

function Stat({
  icon: Icon,
  label,
  value,
  hint,
}: {
  icon: typeof Trophy
  label: string
  value: string
  hint?: string
}) {
  return (
    <Card>
      <CardBody className="flex items-center gap-4">
        <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
          <Icon size={22} />
        </div>
        <div>
          <p className="text-sm text-slate-500">{label}</p>
          <p className="text-xl font-bold text-slate-900">{value}</p>
          {hint && <p className="text-xs text-slate-400">{hint}</p>}
        </div>
      </CardBody>
    </Card>
  )
}

export function DashboardPage() {
  const { data: projects = [], isLoading: loadingProjects, isError: projectsError } = useProjects()
  const { data: criteria = [], isLoading: loadingCriteria, isError: criteriaError } = useCriteria()
  const { data: ranking = [], isLoading: loadingRanking, isError: rankingError } = useRanking()
  const [selected, setSelected] = useState(0)

  const isLoading = loadingProjects || loadingCriteria || loadingRanking
  const isError = projectsError || criteriaError || rankingError
  const top = ranking[0]
  const current = ranking[selected]

  return (
    <div>
      <PageHeader
        title="Dashboard de Resultados"
        description="Ranqueamento dos projetos via AHP + TOPSIS, com decisão auditável."
      />

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat icon={FolderKanban} label="Projetos avaliados" value={String(projects.length)} />
        <Stat
          icon={Trophy}
          label="Melhor colocado"
          value={top?.projectName ?? '—'}
          hint={top ? `Proximidade ${(top.closeness * 100).toFixed(1)}%` : undefined}
        />
        <Stat icon={ListChecks} label="Critérios ativos" value={String(criteria.length)} hint="4 dimensões" />
        <Stat icon={Sparkles} label="Método" value="AHP + TOPSIS" hint="pesos calibráveis" />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader
            title="Ranking de projetos"
            subtitle="Coeficiente de proximidade à solução ideal (0–100)"
          />
          <CardBody>
            {isLoading ? (
              <LoadingState label="Calculando ranking..." />
            ) : isError ? (
              <ErrorState label="Não foi possível carregar o ranking." />
            ) : ranking.length === 0 ? (
              <EmptyState label="Nenhum projeto disponível para ranquear." />
            ) : (
              <RankingBar results={ranking} />
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Perfil por dimensão" subtitle={current?.projectName ?? '—'} />
          <CardBody>
            {isLoading ? (
              <LoadingState label="Carregando perfil..." />
            ) : isError ? (
              <ErrorState label="Não foi possível carregar o perfil por dimensão." />
            ) : current ? (
              <>
                <RadarDimensions result={current} />
                <div className="mt-3 flex flex-wrap gap-2">
                  {ranking.map((r, i) => (
                    <button
                      key={r.projectId}
                      onClick={() => setSelected(i)}
                      className={
                        'rounded-full border px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300 ' +
                        (i === selected
                          ? 'border-brand-300 bg-brand-50 text-brand-700'
                          : 'border-slate-200 text-slate-500 hover:bg-slate-50')
                      }
                    >
                      {r.projectName}
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <EmptyState label="Sem dados para o perfil por dimensão." />
            )}
          </CardBody>
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader
          title="Trilha de auditoria"
          subtitle="Por que este é o ranking? Transparência da decisão."
          action={
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="secondary"
                disabled={ranking.length === 0}
                onClick={() => {
                  exportRankingCsv(ranking)
                  toast.success('CSV exportado.')
                }}
              >
                <Download size={15} /> CSV
              </Button>
              <Button
                size="sm"
                variant="secondary"
                disabled={ranking.length === 0}
                onClick={() => {
                  const ok = exportRankingPdf(ranking, 'Dashboard')
                  if (!ok) toast.error('Permita pop-ups para gerar o PDF.')
                }}
              >
                <FileText size={15} /> PDF
              </Button>
            </div>
          }
        />
        <CardBody>
          {isLoading ? (
            <LoadingState label="Carregando trilha..." />
          ) : isError ? (
            <ErrorState label="Não foi possível carregar a trilha de auditoria." />
          ) : ranking.length === 0 ? (
            <EmptyState label="A trilha será exibida quando houver ranking calculado." />
          ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-left text-xs uppercase tracking-wide text-slate-400">
                  <th className="px-3 py-2">#</th>
                  <th className="px-3 py-2">Projeto</th>
                  <th className="px-3 py-2">Proximidade</th>
                  {Object.values(DIMENSION_LABELS).map((d) => (
                    <th key={d} className="px-3 py-2">{d.split(' ')[0]}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {ranking.map((r) => (
                  <tr key={r.projectId} className="border-b border-slate-50">
                    <td className="px-3 py-2 font-semibold text-slate-400">{r.rank}</td>
                    <td className="px-3 py-2 font-medium text-slate-800">{r.projectName}</td>
                    <td className="px-3 py-2">
                      <span className="font-semibold text-brand-700">
                        {(r.closeness * 100).toFixed(1)}
                      </span>
                    </td>
                    <td className="px-3 py-2 text-slate-600">{r.dimensionScores.TRL}</td>
                    <td className="px-3 py-2 text-slate-600">{r.dimensionScores.ESG}</td>
                    <td className="px-3 py-2 text-slate-600">{r.dimensionScores.Financeiro}</td>
                    <td className="px-3 py-2 text-slate-600">{r.dimensionScores.Equipe}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          )}
        </CardBody>
      </Card>
    </div>
  )
}
