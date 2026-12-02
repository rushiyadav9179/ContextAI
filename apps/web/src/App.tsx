import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { MotionConfig } from 'motion/react'
import { Toaster } from 'sonner'
import { AppShell } from '@/components/layout/AppShell'
import { AppStateProvider } from '@/context/AppStateContext'
import { useAppState } from '@/context/useAppState'
import { ChatPage } from '@/features/chat/ChatPage'
import { LandingPage } from '@/features/landing/LandingPage'
import { LibraryPage } from '@/features/library/LibraryPage'
import { PlaygroundPage } from '@/features/playground/PlaygroundPage'
import { SettingsPage } from '@/features/settings/SettingsPage'

function AppRoutes() {
  const { settings } = useAppState()

  return (
    <MotionConfig reducedMotion={settings.appearance.reducedMotion ? 'always' : 'user'}>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route element={<AppShell />}>
            <Route path="/chat" element={<ChatPage />} />
            <Route path="/library" element={<LibraryPage />} />
            <Route path="/playground" element={<PlaygroundPage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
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
