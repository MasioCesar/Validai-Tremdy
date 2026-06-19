// Fachada de acesso a dados. A UI sempre importa `api` daqui e nunca sabe se
// os dados vêm do mock ou de um backend real. Para plugar a API de verdade,
// implemente `httpApi` (fetch/axios) e troque o flag VITE_USE_MOCK.

import type {
  Criterion,
  Dimension,
  Evaluation,
  Project,
  RankingResult,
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
}

const delay = (ms = 300) => new Promise((r) => setTimeout(r, ms))
const uid = (p: string) => `${p}${Date.now().toString(36)}${Math.floor(Math.random() * 1000)}`

// --- Implementação MOCK (estado em memória) -------------------------------

let projects = [...mockProjects]
let criteria = [...mockCriteria]
let users = [...mockUsers]
let evaluations: Evaluation[] = []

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
}

// --- Implementação HTTP real (stub para evolução) -------------------------
// const BASE = import.meta.env.VITE_API_URL ?? '/api'
// const httpApi: ValidaiApi = { login: (email) => fetch(`${BASE}/auth/login`, ...) ... }

const useMock = import.meta.env.VITE_USE_MOCK !== 'false'

export const api: ValidaiApi = mockApi

export const dataSource = useMock ? 'mock' : 'http'
