import { lazy, Suspense } from 'react'
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes
} from 'react-router-dom'

import { MotionConfig } from 'motion/react'
import { Toaster } from 'sonner'
import { LoaderCircle } from 'lucide-react'

import { AppShell } from '@/components/layout/AppShell'
import { AppStateProvider } from '@/context/AppStateContext'
import { useAppState } from '@/context/useAppState'

// Load pages only when required

const ChatPage = lazy(() =>
  import('@/features/chat/ChatPage').then(module => ({
    default: module.ChatPage
  }))
)

const LibraryPage = lazy(() =>
  import('@/features/library/LibraryPage').then(module => ({
    default: module.LibraryPage
  }))
)

const PlaygroundPage = lazy(() =>
  import('@/features/playground/PlaygroundPage').then(module => ({
    default: module.PlaygroundPage
  }))
)

const SettingsPage = lazy(() =>
  import('@/features/settings/SettingsPage').then(module => ({
    default: module.SettingsPage
  }))
)

function PageLoader() {
  return (
    <div className="flex min-h-[200px] flex-1 items-center justify-center gap-3 text-sm text-ink-muted">
      <LoaderCircle
        size={20}
        className="animate-spin text-accent"
      />
      Loading...
    </div>
  )
}

function AppRoutes() {

  const { settings } = useAppState()

  return (
    <MotionConfig
      reducedMotion={
        settings.appearance.reducedMotion
          ? 'always'
          : 'user'
      }
    >

      <BrowserRouter>

        <Suspense fallback={<PageLoader />}>

          <Routes>

            <Route
              path="/"
              element={<Navigate to="/chat" replace />}
            />

            <Route
              path="/overview"
              element={<Navigate to="/chat" replace />}
            />

            <Route element={<AppShell />}>

              <Route
                path="/chat"
                element={<ChatPage />}
              />

              <Route
                path="/library"
                element={<LibraryPage />}
              />

              <Route
                path="/playground"
                element={<PlaygroundPage />}
              />

              <Route
                path="/settings"
                element={<SettingsPage />}
              />

            </Route>

            <Route
              path="*"
              element={<Navigate to="/chat" replace />}
            />

          </Routes>

        </Suspense>

      </BrowserRouter>

      <Toaster position="top-right" richColors />

    </MotionConfig>
  )
}

export function App() {
  return (
    <AppStateProvider>
      <AppRoutes />
    </AppStateProvider>
  )
}

export default App