import {
  useEffect,
  useState,
  type ReactNode
} from 'react'

import { AppStateContext } from '@/context/useAppState'

import type {
  Conversation,
  UserSettings
} from '@/types'

const SETTINGS_STORAGE_KEY = 'contextai.settings.v2'

const DEFAULT_SETTINGS: UserSettings = {
  ragDefaults: {
    topK: 3
  },
  appearance: {
    reducedMotion: false
  }
}

export function AppStateProvider({
  children
}: {
  children: ReactNode
}) {

  const [conversations, setConversations] =
    useState<Conversation[]>([])

  const [settings, setSettings] =
    useState<UserSettings>(() => {

      try {

        const saved = localStorage.getItem(
          SETTINGS_STORAGE_KEY
        )

        if (saved) {

          const parsed = JSON.parse(saved)

          const topK = parsed.ragDefaults?.topK

          return {
            ragDefaults: {
              topK:
                Number.isInteger(topK) &&
                topK >= 1 &&
                topK <= 10
                  ? topK
                  : 3
            },
            appearance: {
              reducedMotion:
                parsed.appearance?.reducedMotion === true
            }
          }
        }

      } catch {
        // Use defaults if storage is unavailable
      }

      return DEFAULT_SETTINGS
    })

  useEffect(() => {

    try {

      localStorage.setItem(
        SETTINGS_STORAGE_KEY,
        JSON.stringify(settings)
      )

    } catch {
      // Preferences remain available for this session
    }

  }, [settings])

  return (

    <AppStateContext.Provider
      value={{
        conversations,
        setConversations,
        settings,
        setSettings
      }}
    >

      {children}

    </AppStateContext.Provider>
  )
}