import { createContext, useContext } from 'react'
import type { Conversation, DocumentItem, UserSettings } from '@/types'

export interface AppStateContextValue {
  documents: DocumentItem[]
  setDocuments: React.Dispatch<React.SetStateAction<DocumentItem[]>>
  conversations: Conversation[]
  setConversations: React.Dispatch<React.SetStateAction<Conversation[]>>
  settings: UserSettings
  setSettings: React.Dispatch<React.SetStateAction<UserSettings>>
  resetDemoData: () => void
}

export const AppStateContext = createContext<AppStateContextValue | null>(null)

export function useAppState() {
  const ctx = useContext(AppStateContext)
  if (!ctx) {
    throw new Error('useAppState must be used within AppStateProvider')
  }
  return ctx
}
