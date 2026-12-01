import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider, useAuth } from './hooks/useAuth'
import { MyObservationsProvider } from './hooks/useObservations'
import { ToastProvider } from './components/Toast'
import { Splash } from './components/Splash'
import { Layout } from './components/Layout'
import LoginPage from './pages/LoginPage'
import OnboardingPage from './pages/OnboardingPage'
import HistoryPage from './pages/HistoryPage'
import CapturePage from './pages/CapturePage'
import ObservationPage from './pages/ObservationPage'
import ProfilePage from './pages/ProfilePage'

const MapPage = lazy(() => import('./pages/MapPage'))
const DashboardPage = lazy(() => import('./pages/DashboardPage'))

function Gate() {
  const { state } = useAuth()
  switch (state.status) {
    case 'loading':
      return <Splash />
    case 'signedOut':
      return <LoginPage />
    case 'needsProfile':
      return <OnboardingPage />
    case 'offlineNoProfile':
      return <Splash text="Sambungkan ke internet sekali untuk menyelesaikan pendaftaran username." />
    case 'ready':
      return (
        <MyObservationsProvider>
          <Routes>
            <Route element={<Layout />}>
              <Route index element={<HistoryPage />} />
              <Route path="potret" element={<CapturePage />} />
              <Route path="observasi/:id" element={<ObservationPage />} />
              <Route
                path="peta"
                element={
                  <Suspense fallback={<Splash text="Memuat peta…" />}>
                    <MapPage />
                  </Suspense>
                }
              />
              <Route
                path="dasbor"
                element={
                  <Suspense fallback={<Splash text="Memuat dasbor…" />}>
                    <DashboardPage />
                  </Suspense>
                }
              />
              <Route path="profil" element={<ProfilePage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </MyObservationsProvider>
      )
  }
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <Gate />
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  )
}
