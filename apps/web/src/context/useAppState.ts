import { createContext, useContext } from 'react'

import type {
  Conversation,
  UserSettings
} from '@/types'

export interface AppStateContextValue {

  conversations: Conversation[]

  setConversations:
    React.Dispatch<React.SetStateAction<Conversation[]>>

  settings: UserSettings

  setSettings:
    React.Dispatch<React.SetStateAction<UserSettings>>
}

export const AppStateContext =
  createContext<AppStateContextValue | null>(null)

export function useAppState() {

  const context = useContext(AppStateContext)

  if (!context) {
    throw new Error(
      'useAppState must be used within AppStateProvider'
    )
  }

  return context
}