import { Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from '@/components/ui/Toaster'
import { AppLayout } from '@/components/layout/AppLayout'
import { RequireAuth } from '@/routes/RequireAuth'
import { RequireRole } from '@/routes/RequireRole'
import { LoginPage } from '@/features/auth/LoginPage'
import { DashboardPage } from '@/features/dashboard/DashboardPage'
import { ProjectsPage } from '@/features/projects/ProjectsPage'
import { ProjectFormPage } from '@/features/projects/ProjectFormPage'
import { ProjectDetailPage } from '@/features/projects/ProjectDetailPage'
import { EvaluationPage } from '@/features/evaluation/EvaluationPage'
import { AdminPage } from '@/features/admin/AdminPage'

export default function App() {
  return (
    <>
      <Toaster />
      <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        element={
          <RequireAuth>
            <AppLayout />
          </RequireAuth>
        }
      >
        <Route path="/" element={<DashboardPage />} />
        <Route path="/projetos" element={<ProjectsPage />} />
        <Route
          path="/projetos/novo"
          element={
            <RequireRole roles={['admin', 'avaliador']}>
              <ProjectFormPage />
            </RequireRole>
          }
        />
        <Route path="/projetos/:id" element={<ProjectDetailPage />} />
        <Route
          path="/projetos/:id/editar"
          element={
            <RequireRole roles={['admin', 'avaliador']}>
              <ProjectFormPage />
            </RequireRole>
          }
        />
        <Route
          path="/avaliacao"
          element={
            <RequireRole roles={['admin', 'avaliador']}>
              <EvaluationPage />
            </RequireRole>
          }
        />
        <Route
          path="/admin"
          element={
            <RequireRole roles={['admin']}>
              <AdminPage />
            </RequireRole>
          }
        />
      </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}
