// Fachada de acesso a dados. A UI sempre importa `api` daqui e nunca sabe se
// os dados vêm do mock ou de um backend real. Para plugar a API de verdade,
// implemente `httpApi` (fetch/axios) e troque o flag VITE_USE_MOCK.

import type {
  CalibrationResult,
  Criterion,
  Dimension,
  Evaluation,
  Project,
  RankingResult,
  UsabilityFeedback,
  User,
} from '@/domain/types'
import { topsis, applyDimensionWeights } from '@/lib/mcdm'
import {
  defaultDimensionWeights,
  mockCriteria,
  mockProjects,
  mockUsers,
} from '@/services/mock/data'

export interface ValidaiApi {
  login(email: string): Promise<User>

  getUsers(): Promise<User[]>
  createUser(input: Omit<User, 'id'>): Promise<User>
  updateUser(id: string, input: Partial<Omit<User, 'id'>>): Promise<User>
  deleteUser(id: string): Promise<void>

  getCriteria(): Promise<Criterion[]>
  createCriterion(input: Omit<Criterion, 'id'>): Promise<Criterion>
  updateCriterion(id: string, input: Partial<Omit<Criterion, 'id'>>): Promise<Criterion>
  deleteCriterion(id: string): Promise<void>

  getProjects(): Promise<Project[]>
  getProject(id: string): Promise<Project | undefined>
  createProject(input: Omit<Project, 'id' | 'createdAt'>): Promise<Project>
  updateProject(id: string, input: Partial<Omit<Project, 'id' | 'createdAt'>>): Promise<Project>
  deleteProject(id: string): Promise<void>

  getRanking(weights?: Record<Dimension, number>): Promise<RankingResult[]>

  getEvaluations(): Promise<Evaluation[]>
  saveEvaluation(input: Omit<Evaluation, 'id' | 'createdAt'>): Promise<Evaluation>

  getUsabilityFeedback(): Promise<UsabilityFeedback[]>
  saveUsabilityFeedback(input: Omit<UsabilityFeedback, 'id' | 'createdAt'>): Promise<UsabilityFeedback>

  calibrate(): Promise<CalibrationResult>
}

const delay = (ms = 300) => new Promise((r) => setTimeout(r, ms))
const uid = (p: string) => `${p}${Date.now().toString(36)}${Math.floor(Math.random() * 1000)}`

// --- Implementação MOCK (estado em memória) -------------------------------

let projects = [...mockProjects]
let criteria = [...mockCriteria]
let users = [...mockUsers]
let evaluations: Evaluation[] = []
let usabilityFeedback: UsabilityFeedback[] = []

function notFound(entity: string): never {
  throw new Error(`${entity} não encontrado`)
}

const mockApi: ValidaiApi = {
  async login(email) {
    await delay()
    const found = users.find((u) => u.email.toLowerCase() === email.toLowerCase())
    return found ?? users[0]
  },

  async getUsers() {
    await delay()
    return [...users]
  },
  async createUser(input) {
    await delay()
    const user: User = { ...input, id: uid('u') }
    users = [...users, user]
    return user
  },
  async updateUser(id, input) {
    await delay()
    const idx = users.findIndex((u) => u.id === id)
    if (idx < 0) notFound('Usuário')
    users[idx] = { ...users[idx], ...input }
    return users[idx]
  },
  async deleteUser(id) {
    await delay()
    users = users.filter((u) => u.id !== id)
  },

  async getCriteria() {
    await delay()
    return [...criteria]
  },
  async createCriterion(input) {
    await delay()
    const criterion: Criterion = { ...input, id: uid('c') }
    criteria = [...criteria, criterion]
    return criterion
  },
  async updateCriterion(id, input) {
    await delay()
    const idx = criteria.findIndex((c) => c.id === id)
    if (idx < 0) notFound('Critério')
    criteria[idx] = { ...criteria[idx], ...input }
    return criteria[idx]
  },
  async deleteCriterion(id) {
    await delay()
    criteria = criteria.filter((c) => c.id !== id)
  },

  async getProjects() {
    await delay()
    return [...projects]
  },
  async getProject(id) {
    await delay()
    return projects.find((p) => p.id === id)
  },
  async createProject(input) {
    await delay()
    const project: Project = {
      ...input,
      id: uid('p'),
      createdAt: new Date().toISOString().slice(0, 10),
    }
    projects = [project, ...projects]
    return project
  },
  async updateProject(id, input) {
    await delay()
    const idx = projects.findIndex((p) => p.id === id)
    if (idx < 0) notFound('Projeto')
    projects[idx] = { ...projects[idx], ...input }
    return projects[idx]
  },
  async deleteProject(id) {
    await delay()
    projects = projects.filter((p) => p.id !== id)
  },

  async getRanking(weights) {
    await delay()
    const weighted = applyDimensionWeights(criteria, weights ?? defaultDimensionWeights)
    return topsis(projects, weighted)
  },

  async getEvaluations() {
    await delay()
    return [...evaluations]
  },
  async saveEvaluation(input) {
    await delay()
    const evaluation: Evaluation = {
      ...input,
      id: uid('e'),
      createdAt: new Date().toISOString().slice(0, 19).replace('T', ' '),
    }
    evaluations = [evaluation, ...evaluations]
    return evaluation
  },

  async getUsabilityFeedback() {
    await delay()
    return [...usabilityFeedback]
  },
  async saveUsabilityFeedback(input) {
    await delay()
    const feedback: UsabilityFeedback = {
      ...input,
      id: uid('f'),
      createdAt: new Date().toISOString().slice(0, 19).replace('T', ' '),
    }
    usabilityFeedback = [feedback, ...usabilityFeedback]
    return feedback
  },

  async calibrate() {
    await delay()
    // Mock: a calibração real por ML roda no backend. Aqui devolvemos os pesos
    // default como sugestão, sinalizando que o ML exige o backend.
    return {
      criterionWeights: {},
      dimensionWeights: defaultDimensionWeights,
      metrics: { accuracy: 0, auc: null, samples: 0, trainedOn: 0 },
      error: 'Calibração por ML disponível apenas com o backend (VITE_USE_MOCK=false).',
    }
  },
}

// --- Implementação HTTP real (backend FastAPI) ----------------------------

const BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:8000'

async function http<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...init,
  })
  if (!res.ok) throw new Error(`HTTP ${res.status} em ${path}`)
  if (res.status === 204) return undefined as T
  return (await res.json()) as T
}

const httpApi: ValidaiApi = {
  login: (email) => http<User>('/auth/login', { method: 'POST', body: JSON.stringify({ email }) }),

  getUsers: () => http<User[]>('/users'),
  createUser: (input) => http<User>('/users', { method: 'POST', body: JSON.stringify(input) }),
  updateUser: (id, input) => http<User>(`/users/${id}`, { method: 'PATCH', body: JSON.stringify(input) }),
  deleteUser: (id) => http<void>(`/users/${id}`, { method: 'DELETE' }),

  getCriteria: () => http<Criterion[]>('/criteria'),
  createCriterion: (input) => http<Criterion>('/criteria', { method: 'POST', body: JSON.stringify(input) }),
  updateCriterion: (id, input) => http<Criterion>(`/criteria/${id}`, { method: 'PATCH', body: JSON.stringify(input) }),
  deleteCriterion: (id) => http<void>(`/criteria/${id}`, { method: 'DELETE' }),

  getProjects: () => http<Project[]>('/projects'),
  async getProject(id) {
    const res = await fetch(`${BASE}/projects/${id}`)
    if (res.status === 404) return undefined
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    return (await res.json()) as Project
  },
  createProject: (input) => http<Project>('/projects', { method: 'POST', body: JSON.stringify(input) }),
  updateProject: (id, input) => http<Project>(`/projects/${id}`, { method: 'PATCH', body: JSON.stringify(input) }),
  deleteProject: (id) => http<void>(`/projects/${id}`, { method: 'DELETE' }),

  getRanking: (weights) =>
    http<RankingResult[]>('/ranking', { method: 'POST', body: JSON.stringify({ weights: weights ?? null }) }),

  getEvaluations: () => http<Evaluation[]>('/evaluations'),
  saveEvaluation: (input) => http<Evaluation>('/evaluations', { method: 'POST', body: JSON.stringify(input) }),

  getUsabilityFeedback: () => http<UsabilityFeedback[]>('/usability-feedback'),
  saveUsabilityFeedback: (input) =>
    http<UsabilityFeedback>('/usability-feedback', { method: 'POST', body: JSON.stringify(input) }),

  calibrate: () => http<CalibrationResult>('/ml/calibrate', { method: 'POST' }),
}

const useMock = import.meta.env.VITE_USE_MOCK !== 'false'

export const api: ValidaiApi = useMock ? mockApi : httpApi

export const dataSource = useMock ? 'mock' : 'http'
