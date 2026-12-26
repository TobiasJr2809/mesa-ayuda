import { Navigate, Route, Routes } from 'react-router'
import { AppLayout } from './components/AppLayout.tsx'
import { DashboardPage } from './pages/DashboardPage.tsx'
import { EquipmentPage } from './pages/EquipmentPage.tsx'
import { InboxPage } from './pages/InboxPage.tsx'
import { LoginPage } from './pages/LoginPage.tsx'
import { MyRequestsPage } from './pages/MyRequestsPage.tsx'
import { NewRequestPage } from './pages/NewRequestPage.tsx'
import { RegisterPage } from './pages/RegisterPage.tsx'
import { RequestDetailPage } from './pages/RequestDetailPage.tsx'
import { RequestsProvider } from './requests/RequestsProvider.tsx'
import { RequireRole } from './session/RequireRole.tsx'

export default function App() {
  return (
    <Routes>
      <Route index element={<LoginPage />} />
      <Route path="registro" element={<RegisterPage />} />

      <Route element={<RequireRole role="usuario" />}>
        <Route element={<AppLayout />}>
          <Route element={<RequestsProvider />}>
            <Route path="solicitudes" element={<MyRequestsPage />} />
            <Route path="solicitudes/:id" element={<RequestDetailPage />} />
            <Route path="nueva" element={<NewRequestPage />} />
          </Route>
        </Route>
      </Route>

      <Route element={<RequireRole role="tecnico" />}>
        <Route element={<AppLayout />}>
          <Route element={<RequestsProvider />}>
            <Route path="bandeja" element={<InboxPage />} />
            <Route path="bandeja/:id" element={<RequestDetailPage />} />
            <Route path="tablero" element={<DashboardPage />} />
            <Route path="equipos" element={<EquipmentPage />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
