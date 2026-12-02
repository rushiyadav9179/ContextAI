import { useEffect, useState } from 'react'
import {
  Activity,
  CheckCircle2,
  Palette,
  RefreshCw,
  RotateCcw,
  Sliders,
  Sparkles,
  User,
  XCircle,
} from 'lucide-react'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Slider } from '@/components/ui/Slider'
import { useAppState } from '@/context/useAppState'
import { EMBEDDING_MODELS } from '@/data/demoData'
import { cn } from '@/lib/cn'
import { checkApiHealth } from '@/services/healthService'
import type { EmbeddingModelId, HealthStatus } from '@/types'

export function SettingsPage() {
  const { settings, setSettings, resetDemoData } = useAppState()
  const [health, setHealth] = useState<HealthStatus | null>(null)
  const [checkingHealth, setCheckingHealth] = useState(false)

  const refreshHealth = async () => {
    setCheckingHealth(true)
    const result = await checkApiHealth()
    setHealth(result)
    setCheckingHealth(false)
  }

  useEffect(() => {
    let active = true
    void checkApiHealth().then((result) => {
      if (active) setHealth(result)
    })
    return () => {
      active = false
    }
  }, [])

  const handleSaveToast = () => {
    toast.success('Preferences saved locally')
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <Badge variant="demo">Local Workspace Preferences</Badge>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
            Settings
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Manage your profile, AI synthesis preferences, RAG defaults, and appearance.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            resetDemoData()
            toast.success('Demo data & settings restored to defaults')
          }}
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reset Demo Data</span>
        </Button>
      </div>

      {/* Live Backend Health Status */}
      <Card className="p-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
              <Activity className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-semibold text-ink">
                  API Health Status
                </h2>
                {health?.status === 'healthy' ? (
                  <Badge variant="success">
                    <CheckCircle2 className="h-3 w-3" />
                    Connected
                  </Badge>
                ) : (
                  <Badge variant="warning">
                    <XCircle className="h-3 w-3" />
                    {health ? 'Unreachable' : 'Checking…'}
                  </Badge>
                )}
              </div>
              <p className="mt-1 text-xs text-ink-muted">
                Live check against <code className="font-mono">/api/health</code> via
                Vite proxy
                {health?.latencyMs !== undefined ? ` · ${health.latencyMs}ms` : ''}
                {health?.checkedAt ? ` · Checked ${health.checkedAt}` : ''}
              </p>
            </div>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={refreshHealth}
            disabled={checkingHealth}
          >
            <RefreshCw className={cn('h-3.5 w-3.5', checkingHealth && 'animate-spin')} />
            <span>Verify Health</span>
          </Button>
        </div>
      </Card>

      {/* Profile */}
      <Card className="p-5 sm:p-6">
        <div className="flex items-center gap-2 border-b border-line pb-3">
          <User className="h-4 w-4 text-accent" />
          <h2 className="text-sm font-semibold text-ink">Profile</h2>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="set-name" className="block text-xs font-medium text-ink-muted">
              Full Name
            </label>
            <input
              id="set-name"
              type="text"
              value={settings.profile.name}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  profile: { ...prev.profile, name: e.target.value },
                }))
              }
              className="mt-1.5 h-10 w-full rounded-xl border border-line bg-canvas px-3 text-sm text-ink focus:border-accent focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="set-email" className="block text-xs font-medium text-ink-muted">
              Email (Demo)
            </label>
            <input
              id="set-email"
              type="email"
              value={settings.profile.email}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  profile: { ...prev.profile, email: e.target.value },
                }))
              }
              className="mt-1.5 h-10 w-full rounded-xl border border-line bg-canvas px-3 text-sm text-ink focus:border-accent focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="set-role" className="block text-xs font-medium text-ink-muted">
              Role
            </label>
            <input
              id="set-role"
              type="text"
              value={settings.profile.role}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  profile: { ...prev.profile, role: e.target.value },
                }))
              }
              className="mt-1.5 h-10 w-full rounded-xl border border-line bg-canvas px-3 text-sm text-ink focus:border-accent focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="set-workspace"
              className="block text-xs font-medium text-ink-muted"
            >
              Workspace Name
            </label>
            <input
              id="set-workspace"
              type="text"
              value={settings.profile.workspaceName}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  profile: { ...prev.profile, workspaceName: e.target.value },
                }))
              }
              className="mt-1.5 h-10 w-full rounded-xl border border-line bg-canvas px-3 text-sm text-ink focus:border-accent focus:outline-none"
            />
          </div>
        </div>
      </Card>

      {/* AI Model Preferences */}
      <Card className="p-5 sm:p-6">
        <div className="flex items-center gap-2 border-b border-line pb-3">
          <Sparkles className="h-4 w-4 text-accent" />
          <h2 className="text-sm font-semibold text-ink">AI Model Preferences</h2>
        </div>

        <div className="mt-4 space-y-5">
          <div>
            <label htmlFor="set-model" className="block text-xs font-medium text-ink-muted">
              Preferred Synthesis Model (Illustrative)
            </label>
            <select
              id="set-model"
              value={settings.ai.preferredModel}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  ai: { ...prev.ai, preferredModel: e.target.value },
                }))
              }
              className="mt-1.5 h-10 w-full rounded-xl border border-line bg-canvas px-3 text-sm text-ink focus:border-accent focus:outline-none"
            >
              <option value="Gemini 2.5 Pro (Demo)">Gemini 2.5 Pro (Demo)</option>
              <option value="Claude 3.7 Sonnet (Demo)">Claude 3.7 Sonnet (Demo)</option>
              <option value="GPT-4.1 (Demo)">GPT-4.1 (Demo)</option>
            </select>
          </div>

          <Slider
            id="set-temp"
            label="Temperature"
            min={0}
            max={1}
            step={0.1}
            value={settings.ai.temperature}
            onChange={(v) =>
              setSettings((prev) => ({
                ...prev,
                ai: { ...prev.ai, temperature: v },
              }))
            }
            helper="Lower = more deterministic"
          />

          <div className="flex items-center justify-between gap-4 rounded-xl border border-line bg-canvas p-3.5">
            <div>
              <p className="text-sm font-medium text-ink">Strict Citation Grounding</p>
              <p className="text-xs text-ink-subtle">
                Require inline [index] markers for every factual statement
              </p>
            </div>
            <input
              type="checkbox"
              aria-label="Strict Citation Grounding"
              checked={settings.ai.strictCitations}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  ai: { ...prev.ai, strictCitations: e.target.checked },
                }))
              }
              className="h-4.5 w-4.5 accent-accent"
            />
          </div>
        </div>
      </Card>

      {/* RAG Default Configurations */}
      <Card className="p-5 sm:p-6">
        <div className="flex items-center gap-2 border-b border-line pb-3">
          <Sliders className="h-4 w-4 text-accent" />
          <h2 className="text-sm font-semibold text-ink">RAG Default Configurations</h2>
        </div>

        <div className="mt-4 space-y-5">
          <Slider
            id="set-chunk-size"
            label="Default Chunk Size"
            min={256}
            max={2048}
            step={64}
            unit="tokens"
            value={settings.ragDefaults.chunkSize}
            onChange={(v) =>
              setSettings((prev) => ({
                ...prev,
                ragDefaults: { ...prev.ragDefaults, chunkSize: v },
              }))
            }
          />

          <Slider
            id="set-chunk-overlap"
            label="Default Chunk Overlap"
            min={0}
            max={256}
            step={16}
            unit="tokens"
            value={settings.ragDefaults.chunkOverlap}
            onChange={(v) =>
              setSettings((prev) => ({
                ...prev,
                ragDefaults: { ...prev.ragDefaults, chunkOverlap: v },
              }))
            }
          />

          <Slider
            id="set-topk"
            label="Default Top-K"
            min={1}
            max={6}
            step={1}
            unit="chunks"
            value={settings.ragDefaults.topK}
            onChange={(v) =>
              setSettings((prev) => ({
                ...prev,
                ragDefaults: { ...prev.ragDefaults, topK: v },
              }))
            }
          />

          <div>
            <label htmlFor="set-embed" className="block text-xs font-medium text-ink-muted">
              Default Embedding Model
            </label>
            <select
              id="set-embed"
              value={settings.ragDefaults.embeddingModel}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  ragDefaults: {
                    ...prev.ragDefaults,
                    embeddingModel: e.target.value as EmbeddingModelId,
                  },
                }))
              }
              className="mt-1.5 h-10 w-full rounded-xl border border-line bg-canvas px-3 text-sm text-ink focus:border-accent focus:outline-none"
            >
              {EMBEDDING_MODELS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label} ({m.provider})
                </option>
              ))}
            </select>
          </div>
        </div>
      </Card>

      {/* Appearance */}
      <Card className="p-5 sm:p-6">
        <div className="flex items-center gap-2 border-b border-line pb-3">
          <Palette className="h-4 w-4 text-accent" />
          <h2 className="text-sm font-semibold text-ink">Appearance</h2>
        </div>

        <div className="mt-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-ink">Theme</p>
              <p className="text-xs text-ink-subtle">
                Warm Alabaster Light with subtle lavender & blue accents
              </p>
            </div>
            <Badge variant="accent">Warm Light Active</Badge>
          </div>

          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-ink">Interface Density</p>
              <p className="text-xs text-ink-subtle">
                Adjust spacing across cards and tables
              </p>
            </div>
            <div className="flex rounded-xl border border-line bg-canvas p-1">
              {(['comfortable', 'compact'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() =>
                    setSettings((prev) => ({
                      ...prev,
                      appearance: { ...prev.appearance, density: mode },
                    }))
                  }
                  className={cn(
                    'rounded-lg px-3 py-1 text-xs font-medium capitalize transition-colors',
                    settings.appearance.density === mode
                      ? 'bg-accent-soft text-accent'
                      : 'text-ink-muted hover:text-ink',
                  )}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 rounded-xl border border-line bg-canvas p-3.5">
            <div>
              <p className="text-sm font-medium text-ink">Reduced Motion</p>
              <p className="text-xs text-ink-subtle">
                Minimize transition animations across panels and sheets
              </p>
            </div>
            <input
              type="checkbox"
              aria-label="Reduced Motion"
              checked={settings.appearance.reducedMotion}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  appearance: { ...prev.appearance, reducedMotion: e.target.checked },
                }))
              }
              className="h-4.5 w-4.5 accent-accent"
            />
          </div>
        </div>
      </Card>

      <div className="flex justify-end pb-4">
        <Button onClick={handleSaveToast}>Save Preferences</Button>
      </div>
    </div>
  )
}
