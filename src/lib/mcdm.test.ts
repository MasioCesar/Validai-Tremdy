import { describe, expect, it } from 'vitest'

import type { Criterion, Project } from '@/domain/types'
import { ahp, applyDimensionWeights, topsis } from './mcdm'

const criteria: Criterion[] = [
  { id: 'c1', name: 'TRL level', dimension: 'TRL', direction: 'benefit', weight: 0, max: 9 },
  { id: 'c2', name: 'Technical edge', dimension: 'TRL', direction: 'benefit', weight: 0, max: 9 },
  { id: 'c3', name: 'Environmental impact', dimension: 'ESG', direction: 'benefit', weight: 0, max: 9 },
  { id: 'c4', name: 'Social impact', dimension: 'ESG', direction: 'benefit', weight: 0, max: 9 },
  { id: 'c5', name: 'Revenue potential', dimension: 'Financeiro', direction: 'benefit', weight: 0, max: 9 },
  { id: 'c6', name: 'Investment need', dimension: 'Financeiro', direction: 'cost', weight: 0, max: 9 },
  { id: 'c7', name: 'Team experience', dimension: 'Equipe', direction: 'benefit', weight: 0, max: 9 },
  { id: 'c8', name: 'Team fit', dimension: 'Equipe', direction: 'benefit', weight: 0, max: 9 },
]

const projects: Project[] = [
  {
    id: 'p1',
    name: 'AgroSense',
    description: '',
    team: '',
    sector: '',
    stage: 'mvp',
    scores: { c1: 6, c2: 7, c3: 8, c4: 6, c5: 7, c6: 5, c7: 6, c8: 7 },
    createdAt: '2026-05-12',
  },
  {
    id: 'p2',
    name: 'EducaAI',
    description: '',
    team: '',
    sector: '',
    stage: 'tracao',
    scores: { c1: 7, c2: 8, c3: 4, c4: 9, c5: 6, c6: 4, c7: 8, c8: 6 },
    createdAt: '2026-05-20',
  },
  {
    id: 'p3',
    name: 'ReciclaJa',
    description: '',
    team: '',
    sector: '',
    stage: 'mvp',
    scores: { c1: 5, c2: 5, c3: 9, c4: 8, c5: 5, c6: 6, c7: 5, c8: 6 },
    createdAt: '2026-06-01',
  },
  {
    id: 'p4',
    name: 'SaudeConecta',
    description: '',
    team: '',
    sector: '',
    stage: 'escala',
    scores: { c1: 8, c2: 7, c3: 5, c4: 8, c5: 8, c6: 7, c7: 9, c8: 8 },
    createdAt: '2026-06-08',
  },
]

describe('ahp', () => {
  it('returns known weights and consistency ratio for a consistent Saaty matrix', () => {
    const result = ahp([
      [1, 3, 5],
      [1 / 3, 1, 2],
      [1 / 5, 1 / 2, 1],
    ])

    expect(result.consistent).toBe(true)
    expect(result.weights.reduce((acc, weight) => acc + weight, 0)).toBeCloseTo(1)
    expect(result.weights[0]).toBeCloseTo(0.6479468599)
    expect(result.weights[1]).toBeCloseTo(0.2298711755)
    expect(result.weights[2]).toBeCloseTo(0.1221819646)
    expect(result.consistencyRatio).toBeCloseTo(0.0031867826)
  })
})

describe('topsis', () => {
  it('orders projects by the expected closeness ranking', () => {
    const weightedCriteria = applyDimensionWeights(criteria, {
      TRL: 0.3,
      ESG: 0.2,
      Financeiro: 0.3,
      Equipe: 0.2,
    })

    const ranking = topsis(projects, weightedCriteria)

    expect(ranking.map((item) => item.projectId)).toEqual(['p2', 'p4', 'p1', 'p3'])
    expect(ranking.map((item) => item.rank)).toEqual([1, 2, 3, 4])
    expect(ranking[0].closeness).toBeCloseTo(0.575367)
    expect(ranking[1].closeness).toBeCloseTo(0.552873)
    expect(ranking[2].closeness).toBeCloseTo(0.551337)
    expect(ranking[3].closeness).toBeCloseTo(0.363741)
  })
})

describe('applyDimensionWeights', () => {
  it('splits each dimension weight equally among its criteria', () => {
    const weightedCriteria = applyDimensionWeights(criteria, {
      TRL: 0.3,
      ESG: 0.2,
      Financeiro: 0.3,
      Equipe: 0.2,
    })

    expect(weightedCriteria.map((criterion) => criterion.weight)).toEqual([
      0.15,
      0.15,
      0.1,
      0.1,
      0.15,
      0.15,
      0.1,
      0.1,
    ])
    expect(criteria.every((criterion) => criterion.weight === 0)).toBe(true)
  })
})
