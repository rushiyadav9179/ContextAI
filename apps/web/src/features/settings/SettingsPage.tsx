import { useEffect, useState } from 'react'

import {
  RefreshCw,
  Trash2
} from 'lucide-react'

import { toast } from 'sonner'

import { useAppState } from '@/context/useAppState'
import { checkApiHealth } from '@/services/healthService'

import type { HealthStatus } from '@/types'

export function SettingsPage() {

  const {
    settings,
    setSettings,
    setConversations
  } = useAppState()

  const [health, setHealth] =
    useState<HealthStatus | null>(null)

  const [checking, setChecking] =
    useState(false)

  useEffect(() => {

    let active = true

    void checkApiHealth().then(result => {

      if (active) {
        setHealth(result)
      }

    })

    return () => {
      active = false
    }

  }, [])

  async function refreshHealth() {

    setChecking(true)

    try {

      const result = await checkApiHealth()

      setHealth(result)

    } finally {
      setChecking(false)
    }
  }

  function clearHistory() {

    const confirmed = window.confirm(
      'Clear all conversations? Your uploaded documents will not be affected.'
    )

    if (!confirmed) return

    setConversations([])

    toast.success('Chat history cleared')
  }

  return (

    <section className="mx-auto max-w-3xl space-y-8 px-4 py-8 sm:px-8 sm:py-12">

      <header>

        <h1 className="font-serif text-4xl tracking-tight sm:text-5xl">
          Settings
        </h1>

        <p className="mt-3 text-sm text-ink-muted">
          Manage your ContextAI experience.
        </p>

      </header>

      {/* General preferences */}

      <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6">

        <h2 className="mb-5 font-semibold">
          General preferences
        </h2>

        <div className="flex items-center justify-between gap-4">

          <div>

            <label
              htmlFor="default-top-k"
              className="text-sm font-medium"
            >
              Default retrieval count
            </label>

            <p className="mt-1 text-xs text-ink-subtle">
              Number of chunks retrieved for each question.
            </p>

          </div>

          <select
            id="default-top-k"
            value={settings.ragDefaults.topK}
            onChange={event =>
              setSettings(previous => ({
                ...previous,
                ragDefaults: {
                  topK: Number(event.target.value)
                }
              }))
            }
            className="rounded-lg border border-line bg-canvas px-3 py-2 text-sm"
          >

            {Array.from(
              { length: 10 },
              (_, index) => index + 1
            ).map(value => (

              <option key={value} value={value}>
                {value}
              </option>

            ))}

          </select>

        </div>

        <div className="my-5 border-t border-line" />

        <label className="flex items-center justify-between gap-4">

          <div>

            <p className="text-sm font-medium">
              Reduced motion
            </p>

            <p className="mt-1 text-xs text-ink-subtle">
              Minimize supported interface animations.
            </p>

          </div>

          <input
            type="checkbox"
            checked={settings.appearance.reducedMotion}
            onChange={event =>
              setSettings(previous => ({
                ...previous,
                appearance: {
                  reducedMotion: event.target.checked
                }
              }))
            }
            className="h-5 w-5 accent-accent"
          />

        </label>

        <p className="mt-6 text-xs text-ink-subtle">
          Preferences are saved automatically in your browser.
        </p>

      </section>

      {/* Backend connection */}

      <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6">

        <h2 className="mb-5 font-semibold">
          System status
        </h2>

        <div className="flex flex-wrap items-center justify-between gap-4">

          <div>

            <p className="text-sm font-medium">
              Backend connection
            </p>

            <p className={`mt-2 text-xs ${
              health?.status === 'healthy'
                ? 'text-emerald-700'
                : 'text-ink-muted'
            }`}>

              {checking || !health
                ? 'Checking connection...'
                : health.status === 'healthy'
                  ? 'Connected'
                  : 'Backend unreachable'}

            </p>

            {health?.checkedAt && (

              <p className="mt-1 text-xs text-ink-subtle">
                Last checked: {health.checkedAt}
              </p>

            )}

          </div>

          <button
            type="button"
            disabled={checking}
            onClick={() => void refreshHealth()}
            className="flex items-center gap-2 rounded-lg border border-line px-3 py-2 text-xs text-ink-muted hover:bg-surface-subtle"
          >

            <RefreshCw
              size={15}
              className={checking ? 'animate-spin' : ''}
            />

            Check connection

          </button>

        </div>

        <details className="mt-5 border-t border-line pt-5">

          <summary className="cursor-pointer text-sm text-ink-muted">
            System information
          </summary>

          <div className="mt-4 space-y-3 text-sm text-ink-muted">

            <p>Application: ContextAI</p>

            <p>Backend: Node.js + Express</p>

            <p>Database: Supabase PostgreSQL</p>

            <p>Vector storage: pgvector</p>

            <p>AI provider: Google Gemini</p>

            <p>Orchestration: LangChain + LangGraph</p>

          </div>

        </details>

      </section>

      {/* Conversation management */}

      <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6">

        <h2 className="font-semibold">
          Conversation data
        </h2>

        <p className="mt-3 text-sm leading-relaxed text-ink-muted">
          Clear conversations from your current session.
          Your uploaded documents and stored embeddings
          will not be affected.
        </p>

        <button
          type="button"
          onClick={clearHistory}
          className="mt-5 flex items-center gap-2 rounded-lg border border-rose-200 px-4 py-2.5 text-sm text-rose-600 hover:bg-rose-50"
        >

          <Trash2 size={16} />

          Clear chat history

        </button>

      </section>

    </section>
  )
}