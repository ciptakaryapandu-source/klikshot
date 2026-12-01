import { StrictMode, Suspense, lazy } from 'react'
import { createRoot } from 'react-dom/client'
import { registerSW } from 'virtual:pwa-register'
import 'leaflet/dist/leaflet.css'
import './index.css'
import { isFirebaseConfigured } from './config'
import SetupNotice from './pages/SetupNotice'
import { Splash } from './components/Splash'

registerSW({ immediate: true })

const App = lazy(() => import('./App'))

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {isFirebaseConfigured ? (
      <Suspense fallback={<Splash />}>
        <App />
      </Suspense>
    ) : (
      <SetupNotice />
    )}
  </StrictMode>,
)
