import { useEffect, useState, type ReactNode } from 'react'
import { AppStateContext } from '@/context/useAppState'
import {
  DEFAULT_USER_SETTINGS,
  DEMO_CONVERSATIONS,
  DEMO_DOCUMENTS,
} from '@/data/demoData'
import type { Conversation, DocumentItem, UserSettings } from '@/types'

const SETTINGS_STORAGE_KEY = 'contextai.settings.v1'

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [documents, setDocuments] = useState<DocumentItem[]>(DEMO_DOCUMENTS)
  const [conversations, setConversations] = useState<Conversation[]>(DEMO_CONVERSATIONS)
  const [settings, setSettings] = useState<UserSettings>(() => {
    try {
      const saved = localStorage.getItem(SETTINGS_STORAGE_KEY)
      if (saved) {
        return { ...DEFAULT_USER_SETTINGS, ...JSON.parse(saved) }
      }
    } catch {
      // ignore storage errors
    }
    return DEFAULT_USER_SETTINGS
  })

  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings))
    } catch {
      // ignore storage errors
    }
  }, [settings])

  const resetDemoData = () => {
    setDocuments(DEMO_DOCUMENTS)
    setConversations(DEMO_CONVERSATIONS)
    setSettings(DEFAULT_USER_SETTINGS)
  }

  return (
    <AppStateContext.Provider
      value={{
        documents,
        setDocuments,
        conversations,
        setConversations,
        settings,
        setSettings,
        resetDemoData,
      }}
    >
      {children}
    </AppStateContext.Provider>
  )
}
