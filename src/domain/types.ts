// Modelos de domínio do Validaí — fonte única de verdade para front e (futuro) back.

export type Role = 'admin' | 'avaliador' | 'gestor'

export interface User {
  id: string
  name: string
  email: string
  role: Role
}

export type Dimension = 'TRL' | 'ESG' | 'Financeiro' | 'Equipe'

export const DIMENSIONS: Dimension[] = ['TRL', 'ESG', 'Financeiro', 'Equipe']

export const DIMENSION_LABELS: Record<Dimension, string> = {
  TRL: 'Maturidade Tecnológica (TRL)',
  ESG: 'Impacto Socioambiental (ESG)',
  Financeiro: 'Viabilidade Financeira',
  Equipe: 'Capacidade da Equipe',
}

export type Direction = 'benefit' | 'cost'

export interface Criterion {
  id: string
  name: string
  dimension: Dimension
  direction: Direction
  /** Peso 0..1, calibrado via AHP/ML. Soma de todos = 1. */
  weight: number
  /** Escala de avaliação, ex.: 1..9 ou 1..5. */
  max: number
}

export type ProjectStage = 'ideacao' | 'mvp' | 'tracao' | 'escala'

export interface Project {
  id: string
  name: string
  description: string
  team: string
  sector: string
  stage: ProjectStage
  /** Notas brutas por critério (criterionId -> valor). */
  scores: Record<string, number>
  createdAt: string
}

/** Resultado calculado pelo motor (TOPSIS) para um projeto. */
export interface RankingResult {
  projectId: string
  projectName: string
  /** Coeficiente de proximidade TOPSIS (0..1). */
  closeness: number
  rank: number
  /** Nota agregada por dimensão (0..100) para os gráficos. */
  dimensionScores: Record<Dimension, number>
}

/** Uma rodada de avaliação salva (elicitação AHP + ranking resultante). */
export interface Evaluation {
  id: string
  evaluatorId: string
  evaluatorName: string
  createdAt: string
  /** Pesos por dimensão usados (soma = 1). */
  dimensionWeights: Record<Dimension, number>
  consistencyRatio: number
  consistent: boolean
  /** Snapshot do ranking — torna a decisão auditável e reproduzível. */
  ranking: RankingResult[]
}

/** Feedback de usabilidade coletado durante testes do protótipo. */
export interface UsabilityFeedback {
  id: string
  userId: string
  userName: string
  page: string
  rating: number
  comment: string
  createdAt: string
}

/** Resultado da calibração de pesos por Machine Learning. */
export interface CalibrationResult {
  criterionWeights: Record<string, number>
  dimensionWeights: Record<Dimension, number>
  metrics: { accuracy: number; auc: number | null; samples: number; trainedOn: number }
  /** Pesos "verdade-oculta" do dataset sintético (para validação/demonstração). */
  hiddenDimensionWeights?: Record<Dimension, number>
  /** Erro médio entre pesos recuperados e a verdade-oculta. */
  recoveryError?: number
  error?: string
}

export const STAGE_LABELS: Record<ProjectStage, string> = {
  ideacao: 'Ideação',
  mvp: 'MVP',
  tracao: 'Tração',
  escala: 'Escala',
}

export const ROLE_LABELS: Record<Role, string> = {
  admin: 'Administrador',
  avaliador: 'Avaliador',
  gestor: 'Gestor',
}
