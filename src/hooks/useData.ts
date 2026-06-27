import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '@/services/api/client'
import type { Criterion, Dimension, Evaluation, Project, UsabilityFeedback, User } from '@/domain/types'

// --- Queries ---------------------------------------------------------------

export function useCriteria() {
  return useQuery({ queryKey: ['criteria'], queryFn: () => api.getCriteria() })
}

export function useProjects() {
  return useQuery({ queryKey: ['projects'], queryFn: () => api.getProjects() })
}

export function useProject(id: string | undefined) {
  return useQuery({
    queryKey: ['project', id],
    queryFn: () => api.getProject(id as string),
    enabled: !!id,
  })
}

export function useUsers() {
  return useQuery({ queryKey: ['users'], queryFn: () => api.getUsers() })
}

export function useRanking(weights?: Record<Dimension, number>) {
  return useQuery({
    queryKey: ['ranking', weights],
    queryFn: () => api.getRanking(weights),
  })
}

export function useEvaluations() {
  return useQuery({ queryKey: ['evaluations'], queryFn: () => api.getEvaluations() })
}

export function useUsabilityFeedback() {
  return useQuery({ queryKey: ['usability-feedback'], queryFn: () => api.getUsabilityFeedback() })
}

// --- Mutations -------------------------------------------------------------

function useInvalidate() {
  const qc = useQueryClient()
  return (keys: string[]) => keys.forEach((k) => qc.invalidateQueries({ queryKey: [k] }))
}

export function useCreateProject() {
  const invalidate = useInvalidate()
  return useMutation({
    mutationFn: (input: Omit<Project, 'id' | 'createdAt'>) => api.createProject(input),
    onSuccess: () => invalidate(['projects', 'ranking']),
  })
}

export function useUpdateProject() {
  const invalidate = useInvalidate()
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: Partial<Omit<Project, 'id' | 'createdAt'>> }) =>
      api.updateProject(id, input),
    onSuccess: () => invalidate(['projects', 'project', 'ranking']),
  })
}

export function useDeleteProject() {
  const invalidate = useInvalidate()
  return useMutation({
    mutationFn: (id: string) => api.deleteProject(id),
    onSuccess: () => invalidate(['projects', 'ranking']),
  })
}

export function useCreateUser() {
  const invalidate = useInvalidate()
  return useMutation({
    mutationFn: (input: Omit<User, 'id'>) => api.createUser(input),
    onSuccess: () => invalidate(['users']),
  })
}

export function useUpdateUser() {
  const invalidate = useInvalidate()
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: Partial<Omit<User, 'id'>> }) =>
      api.updateUser(id, input),
    onSuccess: () => invalidate(['users']),
  })
}

export function useDeleteUser() {
  const invalidate = useInvalidate()
  return useMutation({
    mutationFn: (id: string) => api.deleteUser(id),
    onSuccess: () => invalidate(['users']),
  })
}

export function useCreateCriterion() {
  const invalidate = useInvalidate()
  return useMutation({
    mutationFn: (input: Omit<Criterion, 'id'>) => api.createCriterion(input),
    onSuccess: () => invalidate(['criteria', 'ranking']),
  })
}

export function useUpdateCriterion() {
  const invalidate = useInvalidate()
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: Partial<Omit<Criterion, 'id'>> }) =>
      api.updateCriterion(id, input),
    onSuccess: () => invalidate(['criteria', 'ranking']),
  })
}

export function useDeleteCriterion() {
  const invalidate = useInvalidate()
  return useMutation({
    mutationFn: (id: string) => api.deleteCriterion(id),
    onSuccess: () => invalidate(['criteria', 'ranking']),
  })
}

export function useSaveEvaluation() {
  const invalidate = useInvalidate()
  return useMutation({
    mutationFn: (input: Omit<Evaluation, 'id' | 'createdAt'>) => api.saveEvaluation(input),
    onSuccess: () => invalidate(['evaluations']),
  })
}

export function useSaveUsabilityFeedback() {
  const invalidate = useInvalidate()
  return useMutation({
    mutationFn: (input: Omit<UsabilityFeedback, 'id' | 'createdAt'>) =>
      api.saveUsabilityFeedback(input),
    onSuccess: () => invalidate(['usability-feedback']),
  })
}

export function useCalibrate() {
  return useMutation({ mutationFn: () => api.calibrate() })
}
