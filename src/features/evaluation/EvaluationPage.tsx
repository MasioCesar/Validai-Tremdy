import { useMemo, useState } from 'react'
import { CheckCircle2, AlertTriangle, Save, Download, FileText } from 'lucide-react'
import { PageHeader } from '@/components/ui/PageHeader'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Select } from '@/components/ui/Field'
import { EmptyState } from '@/components/ui/StateBlock'
import { RankingBar } from '@/components/charts/RankingBar'
import { ahp, topsis, applyDimensionWeights } from '@/lib/mcdm'
import { useCriteria, useEvaluations, useProjects, useSaveEvaluation } from '@/hooks/useData'
import { exportRankingCsv, exportRankingPdf } from '@/lib/export'
import { useSession } from '@/store/session'
import { toast } from '@/store/toast'
import type { Dimension } from '@/domain/types'
import { DIMENSIONS, DIMENSION_LABELS } from '@/domain/types'

// Escala fundamental de Saaty (A em relação a B).
const SAATY = [
  { v: 9, label: 'A extremamente mais importante' },
  { v: 7, label: 'A muito mais importante' },
  { v: 5, label: 'A mais importante' },
  { v: 3, label: 'A moderadamente mais importante' },
  { v: 1, label: 'Igualmente importantes' },
  { v: 1 / 3, label: 'B moderadamente mais importante' },
  { v: 1 / 5, label: 'B mais importante' },
  { v: 1 / 7, label: 'B muito mais importante' },
  { v: 1 / 9, label: 'B extremamente mais importante' },
]

const pairs: [number, number][] = []
for (let i = 0; i < DIMENSIONS.length; i++)
  for (let j = i + 1; j < DIMENSIONS.length; j++) pairs.push([i, j])

export function EvaluationPage() {
  const { data: criteria = [] } = useCriteria()
  const { data: projects = [] } = useProjects()

  // Comparações A>B armazenadas por "i-j".
  const [comparisons, setComparisons] = useState<Record<string, number>>(
    () => Object.fromEntries(pairs.map(([i, j]) => [`${i}-${j}`, 1])),
  )

  const { weights, cr, consistent, ranking } = useMemo(() => {
    const n = DIMENSIONS.length
    const matrix = Array.from({ length: n }, () => Array<number>(n).fill(1))
    for (const [i, j] of pairs) {
      const v = comparisons[`${i}-${j}`] ?? 1
      matrix[i][j] = v
      matrix[j][i] = 1 / v
    }
    const result = ahp(matrix)
    const weightRecord = {} as Record<Dimension, number>
    DIMENSIONS.forEach((d, idx) => (weightRecord[d] = result.weights[idx] ?? 0))

    const weighted = applyDimensionWeights(criteria, weightRecord)
    const rank = topsis(projects, weighted)

    return {
      weights: weightRecord,
      cr: result.consistencyRatio,
      consistent: result.consistent,
      ranking: rank,
    }
  }, [comparisons, criteria, projects])

  const user = useSession((s) => s.user)
  const saveEvaluation = useSaveEvaluation()
  const { data: history = [] } = useEvaluations()

  const handleSave = async () => {
    try {
      await saveEvaluation.mutateAsync({
        evaluatorId: user?.id ?? 'anon',
        evaluatorName: user?.name ?? 'Anônimo',
        dimensionWeights: weights,
        consistencyRatio: cr,
        consistent,
        ranking,
      })
      toast.success('Avaliação salva no histórico.')
    } catch {
      toast.error('Erro ao salvar avaliação.')
    }
  }

  return (
    <div>
      <PageHeader
        title="Elicitação de Preferências (AHP)"
        description="Compare a importância relativa das dimensões. Os pesos e o ranking se atualizam em tempo real."
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader
            title="Comparações par-a-par"
            subtitle="Escala fundamental de Saaty (1–9)"
          />
          <CardBody className="space-y-4">
            {pairs.map(([i, j]) => {
              const key = `${i}-${j}`
              return (
                <div key={key} className="rounded-lg border border-slate-100 p-3">
                  <div className="mb-2 flex items-center justify-between text-sm font-medium text-slate-700">
                    <span className="text-brand-700">{DIMENSIONS[i]} (A)</span>
                    <span className="text-slate-300">vs</span>
                    <span className="text-brand-700">{DIMENSIONS[j]} (B)</span>
                  </div>
                  <Select
                    value={comparisons[key]}
                    onChange={(e) =>
                      setComparisons((c) => ({ ...c, [key]: Number(e.target.value) }))
                    }
                  >
                    {SAATY.map((s) => (
                      <option key={s.v} value={s.v}>{s.label}</option>
                    ))}
                  </Select>
                </div>
              )
            })}
          </CardBody>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader
              title="Pesos calibrados"
              subtitle="Vetor de prioridades resultante (soma = 100%)"
              action={
                consistent ? (
                  <Badge tone="green">
                    <CheckCircle2 size={13} className="mr-1" /> CR {(cr * 100).toFixed(1)}%
                  </Badge>
                ) : (
                  <Badge tone="amber">
                    <AlertTriangle size={13} className="mr-1" /> CR {(cr * 100).toFixed(1)}%
                  </Badge>
                )
              }
            />
            <CardBody className="space-y-3">
              {DIMENSIONS.map((d) => (
                <div key={d}>
                  <div className="mb-1 flex justify-between text-sm">
                    <span className="text-slate-600">{DIMENSION_LABELS[d]}</span>
                    <span className="font-semibold text-slate-900">
                      {(weights[d] * 100).toFixed(1)}%
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-brand-600"
                      style={{ width: `${weights[d] * 100}%` }}
                    />
                  </div>
                </div>
              ))}
              {!consistent && (
                <p className="rounded-lg bg-amber-50 p-3 text-xs text-amber-700">
                  Razão de consistência acima de 10%. Revise as comparações — há
                  julgamentos contraditórios.
                </p>
              )}
            </CardBody>
          </Card>

          <Card>
            <CardHeader
              title="Ranking resultante"
              subtitle="Recalculado via TOPSIS"
              action={
                <div className="flex items-center gap-2">
                  <Button size="sm" variant="secondary" onClick={() => { exportRankingCsv(ranking); toast.success('CSV exportado.') }}>
                    <Download size={15} /> CSV
                  </Button>
                  <Button size="sm" variant="secondary" onClick={() => { if (!exportRankingPdf(ranking, 'Avaliação AHP')) toast.error('Permita pop-ups para gerar o PDF.') }}>
                    <FileText size={15} /> PDF
                  </Button>
                  <Button size="sm" onClick={handleSave} disabled={saveEvaluation.isPending}>
                    <Save size={15} /> {saveEvaluation.isPending ? 'Salvando…' : 'Salvar'}
                  </Button>
                </div>
              }
            />
            <CardBody>
              <RankingBar results={ranking} />
            </CardBody>
          </Card>
        </div>
      </div>

      <Card className="mt-6">
        <CardHeader
          title="Histórico de avaliações"
          subtitle="Rodadas salvas — base de auditoria e futura calibração por ML"
        />
        <CardBody className={history.length === 0 ? '' : 'p-0'}>
          {history.length === 0 ? (
            <EmptyState label="Nenhuma avaliação salva ainda. Ajuste os pesos e clique em Salvar." />
          ) : (
            <div className="overflow-x-auto">
            <table className="w-full min-w-[34rem] text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-left text-xs uppercase tracking-wide text-slate-400">
                  <th className="px-5 py-2">Data</th>
                  <th className="px-3 py-2">Avaliador</th>
                  <th className="px-3 py-2">1º colocado</th>
                  <th className="px-3 py-2">Consistência</th>
                </tr>
              </thead>
              <tbody>
                {history.map((e) => (
                  <tr key={e.id} className="border-b border-slate-50 last:border-0">
                    <td className="px-5 py-3 text-slate-600">{e.createdAt}</td>
                    <td className="px-3 py-3 font-medium text-slate-800">{e.evaluatorName}</td>
                    <td className="px-3 py-3 text-slate-700">{e.ranking[0]?.projectName ?? '—'}</td>
                    <td className="px-3 py-3">
                      <Badge tone={e.consistent ? 'green' : 'amber'}>
                        CR {(e.consistencyRatio * 100).toFixed(1)}%
                      </Badge>
                    </td>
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
