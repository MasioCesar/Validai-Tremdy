// Motor de Apoio à Decisão Multicritério (MCDM).
// Implementações didáticas e auditáveis de AHP (elicitação de pesos) e
// TOPSIS (ranqueamento). Sem dependências externas — fácil de portar p/ backend.

import type { Criterion, Dimension, Project, RankingResult } from '@/domain/types'
import { DIMENSIONS } from '@/domain/types'

// ---------------------------------------------------------------------------
// AHP — Analytic Hierarchy Process
// ---------------------------------------------------------------------------

/** Índice Randômico de Saaty por ordem da matriz (n). */
const RANDOM_INDEX: Record<number, number> = {
  1: 0, 2: 0, 3: 0.58, 4: 0.9, 5: 1.12, 6: 1.24, 7: 1.32, 8: 1.41, 9: 1.45,
}

export interface AhpResult {
  /** Vetor de prioridades (pesos) normalizado, soma = 1. */
  weights: number[]
  /** Razão de Consistência. CR < 0,10 é considerado aceitável. */
  consistencyRatio: number
  consistent: boolean
}

/**
 * Calcula prioridades a partir de uma matriz de comparação par-a-par (escala de Saaty).
 * Usa o método da média das colunas normalizadas (aproximação do autovetor).
 */
export function ahp(matrix: number[][]): AhpResult {
  const n = matrix.length
  if (n === 0) return { weights: [], consistencyRatio: 0, consistent: true }

  // Soma de cada coluna.
  const colSums = Array.from({ length: n }, (_, j) =>
    matrix.reduce((acc, row) => acc + row[j], 0),
  )

  // Matriz normalizada + média das linhas => pesos.
  const weights = matrix.map((row) => {
    const rowAvg =
      row.reduce((acc, val, j) => acc + val / (colSums[j] || 1), 0) / n
    return rowAvg
  })

  // Consistência: lambda_max via (A·w)_i / w_i.
  const aw = matrix.map((row) =>
    row.reduce((acc, val, j) => acc + val * weights[j], 0),
  )
  const lambdas = aw.map((v, i) => (weights[i] ? v / weights[i] : 0))
  const lambdaMax = lambdas.reduce((a, b) => a + b, 0) / n

  const ci = n > 1 ? (lambdaMax - n) / (n - 1) : 0
  const ri = RANDOM_INDEX[n] ?? 1.49
  const consistencyRatio = ri === 0 ? 0 : ci / ri

  return {
    weights,
    consistencyRatio,
    consistent: consistencyRatio < 0.1,
  }
}

/** Matriz neutra de comparação (todas as dimensões "igualmente importantes"). */
export function neutralMatrix(n: number): number[][] {
  return Array.from({ length: n }, () => Array<number>(n).fill(1))
}

// ---------------------------------------------------------------------------
// TOPSIS — Technique for Order Preference by Similarity to Ideal Solution
// ---------------------------------------------------------------------------

/**
 * Ranqueia projetos a partir das notas por critério e dos pesos calibrados.
 * Retorna o coeficiente de proximidade (0..1) e as notas agregadas por dimensão.
 */
export function topsis(
  projects: Project[],
  criteria: Criterion[],
): RankingResult[] {
  if (projects.length === 0 || criteria.length === 0) return []

  // Matriz de decisão (alternativas x critérios) com as notas brutas.
  const decision = projects.map((p) =>
    criteria.map((cr) => p.scores[cr.id] ?? 0),
  )

  // 1. Normalização vetorial por coluna.
  const denom = criteria.map((_, j) => {
    const sq = decision.reduce((acc, row) => acc + row[j] * row[j], 0)
    return Math.sqrt(sq) || 1
  })
  const norm = decision.map((row) => row.map((v, j) => v / denom[j]))

  // 2. Matriz ponderada.
  const weighted = norm.map((row) =>
    row.map((v, j) => v * criteria[j].weight),
  )

  // 3. Soluções ideal positiva e negativa (respeitando benefício/custo).
  const idealBest = criteria.map((cr, j) => {
    const col = weighted.map((row) => row[j])
    return cr.direction === 'benefit' ? Math.max(...col) : Math.min(...col)
  })
  const idealWorst = criteria.map((cr, j) => {
    const col = weighted.map((row) => row[j])
    return cr.direction === 'benefit' ? Math.min(...col) : Math.max(...col)
  })

  // 4. Distâncias euclidianas e coeficiente de proximidade.
  const results: RankingResult[] = projects.map((p, i) => {
    const dPlus = Math.sqrt(
      weighted[i].reduce((acc, v, j) => acc + (v - idealBest[j]) ** 2, 0),
    )
    const dMinus = Math.sqrt(
      weighted[i].reduce((acc, v, j) => acc + (v - idealWorst[j]) ** 2, 0),
    )
    const closeness = dPlus + dMinus === 0 ? 0 : dMinus / (dPlus + dMinus)

    return {
      projectId: p.id,
      projectName: p.name,
      closeness,
      rank: 0,
      dimensionScores: dimensionScores(p, criteria),
    }
  })

  // 5. Ordenação e atribuição de posição.
  results.sort((a, b) => b.closeness - a.closeness)
  results.forEach((r, i) => (r.rank = i + 1))

  return results
}

/** Nota média (0..100) de um projeto por dimensão, para os gráficos radar. */
function dimensionScores(
  project: Project,
  criteria: Criterion[],
): Record<Dimension, number> {
  const out = {} as Record<Dimension, number>
  for (const dim of DIMENSIONS) {
    const dimCriteria = criteria.filter((c) => c.dimension === dim)
    if (dimCriteria.length === 0) {
      out[dim] = 0
      continue
    }
    const pct = dimCriteria.map((c) => {
      const raw = project.scores[c.id] ?? 0
      const value = c.direction === 'benefit' ? raw : c.max - raw
      return (value / c.max) * 100
    })
    out[dim] = Math.round(pct.reduce((a, b) => a + b, 0) / pct.length)
  }
  return out
}

/** Distribui um peso de dimensão igualmente entre seus critérios. */
export function applyDimensionWeights(
  criteria: Criterion[],
  dimensionWeights: Record<Dimension, number>,
): Criterion[] {
  return criteria.map((c) => {
    const sameDim = criteria.filter((x) => x.dimension === c.dimension)
    const share = dimensionWeights[c.dimension] / (sameDim.length || 1)
    return { ...c, weight: share }
  })
}
