import { useMemo, useState } from 'react'
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  Clock,
  Cpu,
  Database,
  Play,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Sheet } from '@/components/ui/Sheet'
import { Slider } from '@/components/ui/Slider'
import { useAppState } from '@/context/useAppState'
import {
  DEFAULT_PROMPT_TEMPLATE,
  DEMO_PLAYGROUND_CHUNKS,
  DEMO_WORKFLOW_STAGES,
  EMBEDDING_MODELS,
} from '@/data/demoData'
import { cn } from '@/lib/cn'
import type { EmbeddingModelId, PlaygroundConfig, WorkflowStage } from '@/types'

export function PlaygroundPage() {
  const { settings } = useAppState()

  const [config, setConfig] = useState<PlaygroundConfig>({
    chunkSize: settings.ragDefaults.chunkSize,
    chunkOverlap: settings.ragDefaults.chunkOverlap,
    topK: settings.ragDefaults.topK,
    embeddingModel: settings.ragDefaults.embeddingModel,
    promptTemplate: DEFAULT_PROMPT_TEMPLATE,
  })

  const [query, setQuery] = useState(
    'How does hybrid retrieval combine dense embeddings and BM25?',
  )
  const [isRunning, setIsRunning] = useState(false)
  const [stages, setStages] = useState<WorkflowStage[]>(DEMO_WORKFLOW_STAGES)
  const [configSheetOpen, setConfigSheetOpen] = useState(false)

  const selectedModelInfo =
    EMBEDDING_MODELS.find((m) => m.id === config.embeddingModel) ?? EMBEDDING_MODELS[0]

  const retrievedChunks = useMemo(() => {
    const terms = query
      .toLowerCase()
      .split(/\s+/)
      .filter((t) => t.length > 2)

    const scored = DEMO_PLAYGROUND_CHUNKS.map((chunk) => {
      const contentLower = chunk.content.toLowerCase()
      const hits = terms.filter((t) => contentLower.includes(t)).length
      const modelBoost = config.embeddingModel === 'text-embedding-3-large' ? 0.01 : 0
      const adjustedScore = Math.min(0.98, Number((chunk.score + hits * 0.01 + modelBoost).toFixed(2)))
      const scaledTokens = Math.min(
        config.chunkSize,
        Math.round((chunk.tokens / 512) * config.chunkSize),
      )
      return {
        ...chunk,
        score: adjustedScore,
        tokens: scaledTokens,
      }
    }).sort((a, b) => b.score - a.score)

    return scored.slice(0, config.topK)
  }, [query, config.topK, config.chunkSize, config.embeddingModel])

  const metrics = useMemo(() => {
    const contextTokens = retrievedChunks.reduce((acc, c) => acc + c.tokens, 0)
    const promptBaseTokens = Math.round(config.promptTemplate.length / 4)
    const queryTokens = Math.max(8, Math.round(query.length / 4))
    const inputTokens = contextTokens + promptBaseTokens + queryTokens
    const outputTokens = 215 + config.topK * 14
    const contextWindowMax = selectedModelInfo.maxTokens
    const utilizationPct = Math.min(
      100,
      Math.round(((inputTokens + outputTokens) / contextWindowMax) * 100),
    )
    const totalLatencyMs = stages.reduce((acc, s) => acc + s.durationMs, 0)

    return {
      inputTokens,
      outputTokens,
      contextWindowMax,
      utilizationPct,
      totalLatencyMs,
    }
  }, [retrievedChunks, config.promptTemplate, config.topK, query, selectedModelInfo, stages])

  const runSimulation = () => {
    if (!query.trim() || isRunning) return
    setIsRunning(true)

    setStages((prev) => prev.map((s, i) => ({ ...s, status: i === 0 ? 'running' : 'idle' })))

    DEMO_WORKFLOW_STAGES.forEach((_, idx) => {
      window.setTimeout(() => {
        setStages((prev) =>
          prev.map((s, sIdx) => {
            if (sIdx <= idx) {
              const jitter = Math.round((Math.random() - 0.5) * 18)
              return {
                ...s,
                status: 'completed',
                durationMs: Math.max(12, DEMO_WORKFLOW_STAGES[sIdx].durationMs + jitter),
              }
            }
            if (sIdx === idx + 1) {
              return { ...s, status: 'running' }
            }
            return s
          }),
        )

        if (idx === DEMO_WORKFLOW_STAGES.length - 1) {
          setIsRunning(false)
          toast.success('RAG simulation completed (demo metrics)')
        }
      }, (idx + 1) * 180)
    })
  }

  const renderControls = () => (
    <div className="space-y-5">
      <div className="space-y-4">
        <Slider
          id="pg-chunk-size"
          label="Chunk Size"
          min={256}
          max={2048}
          step={64}
          unit="tokens"
          value={config.chunkSize}
          onChange={(v) => setConfig((prev) => ({ ...prev, chunkSize: v }))}
          helper="Window size per chunk"
        />

        <Slider
          id="pg-chunk-overlap"
          label="Chunk Overlap"
          min={0}
          max={256}
          step={16}
          unit="tokens"
          value={config.chunkOverlap}
          onChange={(v) => setConfig((prev) => ({ ...prev, chunkOverlap: v }))}
          helper="Context continuity"
        />

        <Slider
          id="pg-top-k"
          label="Top-K Retrieval"
          min={1}
          max={6}
          step={1}
          unit="chunks"
          value={config.topK}
          onChange={(v) => setConfig((prev) => ({ ...prev, topK: v }))}
          helper="Passages passed to LLM"
        />
      </div>

      {/* Embedding Model Info */}
      <div className="space-y-2 border-t border-line pt-4">
        <label
          htmlFor="pg-embedding-model"
          className="text-sm font-medium text-ink"
        >
          Embedding Model
        </label>
        <select
          id="pg-embedding-model"
          value={config.embeddingModel}
          onChange={(e) =>
            setConfig((prev) => ({
              ...prev,
              embeddingModel: e.target.value as EmbeddingModelId,
            }))
          }
          className="h-10 w-full rounded-xl border border-line bg-surface px-3 text-sm text-ink focus:border-accent focus:outline-none"
        >
          {EMBEDDING_MODELS.map((m) => (
            <option key={m.id} value={m.id}>
              {m.label} ({m.provider})
            </option>
          ))}
        </select>

        <div className="rounded-xl border border-line bg-canvas p-3 text-xs">
          <div className="flex items-center justify-between text-ink-muted">
            <span>Dimensions</span>
            <span className="font-mono font-semibold text-ink">
              {selectedModelInfo.dimensions.toLocaleString()}
            </span>
          </div>
          <div className="mt-1 flex items-center justify-between text-ink-muted">
            <span>Max Context</span>
            <span className="font-mono font-semibold text-ink">
              {selectedModelInfo.maxTokens.toLocaleString()} tok
            </span>
          </div>
          <p className="mt-2 leading-relaxed text-ink-subtle">
            {selectedModelInfo.description}
          </p>
        </div>
      </div>

      {/* Prompt Template Editor */}
      <div className="space-y-2 border-t border-line pt-4">
        <div className="flex items-center justify-between">
          <label htmlFor="pg-prompt-template" className="text-sm font-medium text-ink">
            Prompt Template
          </label>
          <button
            type="button"
            onClick={() =>
              setConfig((prev) => ({ ...prev, promptTemplate: DEFAULT_PROMPT_TEMPLATE }))
            }
            className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:text-accent-hover"
          >
            <RotateCcw className="h-3 w-3" />
            Reset
          </button>
        </div>
        <textarea
          id="pg-prompt-template"
          rows={6}
          value={config.promptTemplate}
          onChange={(e) =>
            setConfig((prev) => ({ ...prev, promptTemplate: e.target.value }))
          }
          className="w-full rounded-xl border border-line bg-canvas p-3 font-mono text-xs leading-relaxed text-ink focus:border-accent focus:outline-none"
        />
        <p className="text-[11px] text-ink-subtle">
          Supports <code className="font-mono">{'{{context}}'}</code> and{' '}
          <code className="font-mono">{'{{question}}'}</code> variables.
        </p>
      </div>
    </div>
  )

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="demo">
              <Sparkles className="h-3 w-3" />
              Illustrative Demo Simulation
            </Badge>
            <Badge variant="neutral">Local State Controls</Badge>
          </div>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
            RAG Playground
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Tune chunking, Top-K retrieval, and prompt templates. All scores and
            timings below are illustrative demo simulations.
          </p>
        </div>

        <Button
          variant="outline"
          onClick={() => setConfigSheetOpen(true)}
          className="w-full sm:w-auto lg:hidden"
        >
          <SlidersHorizontal className="h-4 w-4 text-accent" />
          <span>Configure RAG Parameters</span>
        </Button>
      </div>

      {/* Main Layout */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Desktop Controls Column */}
        <aside className="hidden lg:col-span-4 lg:block">
          <Card className="sticky top-6 p-5">
            <div className="mb-4 flex items-center justify-between border-b border-line pb-3">
              <h2 className="text-sm font-semibold text-ink">Retrieval Parameters</h2>
              <SlidersHorizontal className="h-4 w-4 text-ink-subtle" />
            </div>
            {renderControls()}
          </Card>
        </aside>

        {/* Diagnostics & Visualization Column */}
        <div className="space-y-6 lg:col-span-8">
          {/* Query Runner */}
          <Card className="p-4 sm:p-5">
            <label
              htmlFor="pg-query"
              className="block text-xs font-semibold uppercase tracking-wider text-ink-subtle"
            >
              Test Retrieval Query
            </label>
            <div className="mt-2 flex flex-col gap-2.5 sm:flex-row">
              <input
                id="pg-query"
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') runSimulation()
                }}
                placeholder="Enter a question to simulate retrieval…"
                className="h-11 flex-1 rounded-xl border border-line bg-canvas px-3.5 text-sm text-ink focus:border-accent focus:outline-none"
              />
              <Button
                onClick={runSimulation}
                disabled={isRunning || !query.trim()}
                className="h-11 shrink-0"
              >
                <Play className="h-4 w-4" />
                <span>{isRunning ? 'Simulating…' : 'Run Simulation'}</span>
              </Button>
            </div>
          </Card>

          {/* Metrics Summary Row */}
          <div className="grid gap-4 sm:grid-cols-3">
            <Card className="p-4">
              <div className="flex items-center justify-between text-xs text-ink-subtle">
                <span>Response Latency (Demo)</span>
                <Clock className="h-4 w-4 text-accent" />
              </div>
              <p className="mt-2 font-mono text-2xl font-semibold text-ink">
                {metrics.totalLatencyMs} ms
              </p>
              <p className="mt-1 text-[11px] text-ink-subtle">
                Retrieval + Rerank + Synthesis
              </p>
            </Card>

            <Card className="p-4">
              <div className="flex items-center justify-between text-xs text-ink-subtle">
                <span>Input / Output Tokens</span>
                <Cpu className="h-4 w-4 text-accent" />
              </div>
              <p className="mt-2 font-mono text-2xl font-semibold text-ink">
                {metrics.inputTokens}{' '}
                <span className="text-sm font-normal text-ink-subtle">
                  / {metrics.outputTokens}
                </span>
              </p>
              <div className="mt-2 flex h-1.5 w-full overflow-hidden rounded-full bg-surface-muted">
                <div
                  className="bg-accent"
                  style={{
                    width: `${Math.round(
                      (metrics.inputTokens / (metrics.inputTokens + metrics.outputTokens)) * 100,
                    )}%`,
                  }}
                />
                <div className="flex-1 bg-lavender" />
              </div>
            </Card>

            <Card className="p-4">
              <div className="flex items-center justify-between text-xs text-ink-subtle">
                <span>Context Utilization</span>
                <Database className="h-4 w-4 text-accent" />
              </div>
              <p className="mt-2 font-mono text-2xl font-semibold text-ink">
                {metrics.utilizationPct}%
              </p>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-surface-muted">
                <div
                  className={cn(
                    'h-full rounded-full transition-all',
                    metrics.utilizationPct > 80 ? 'bg-amber-500' : 'bg-emerald-500',
                  )}
                  style={{ width: `${Math.max(4, metrics.utilizationPct)}%` }}
                />
              </div>
            </Card>
          </div>

          {/* LangGraph Workflow Visualization */}
          <Card className="p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold text-ink">
                  LangGraph Workflow Visualization
                </h2>
                <p className="text-xs text-ink-subtle">
                  Illustrative stateful graph nodes and simulated execution order
                </p>
              </div>
              <Badge variant="demo">Graph Preview</Badge>
            </div>

            <div className="mt-4 flex flex-col gap-2.5 md:flex-row md:items-stretch md:gap-2">
              {stages.map((stage, idx) => (
                <div key={stage.id} className="flex flex-1 items-center gap-2">
                  <div
                    className={cn(
                      'flex-1 rounded-xl border p-3 transition-colors',
                      stage.status === 'running'
                        ? 'border-accent bg-accent-soft/50'
                        : stage.status === 'completed'
                          ? 'border-line bg-canvas'
                          : 'border-line bg-surface-subtle/50 opacity-70',
                    )}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-semibold text-ink">
                        {stage.label}
                      </span>
                      {stage.status === 'completed' && (
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                      )}
                      {stage.status === 'running' && (
                        <Activity className="h-3.5 w-3.5 shrink-0 animate-pulse text-accent" />
                      )}
                    </div>
                    <p className="mt-1 text-[11px] leading-snug text-ink-subtle">
                      {stage.description}
                    </p>
                    <p className="mt-2 font-mono text-[11px] font-medium text-accent">
                      {stage.durationMs} ms
                    </p>
                  </div>
                  {idx < stages.length - 1 && (
                    <ArrowRight className="hidden h-4 w-4 shrink-0 text-ink-subtle md:block" />
                  )}
                </div>
              ))}
            </div>
          </Card>

          {/* Retrieval Execution Timeline */}
          <Card className="p-5">
            <h2 className="text-sm font-semibold text-ink">
              Retrieval Execution Timeline
            </h2>
            <p className="mt-0.5 text-xs text-ink-subtle">
              Per-stage latency waterfall (illustrative demo breakdown)
            </p>
            <div className="mt-4 space-y-2.5">
              {stages.map((stage) => {
                const pct = Math.max(
                  6,
                  Math.round((stage.durationMs / Math.max(1, metrics.totalLatencyMs)) * 100),
                )
                return (
                  <div key={stage.id} className="grid grid-cols-12 items-center gap-3 text-xs">
                    <span className="col-span-4 truncate font-medium text-ink sm:col-span-3">
                      {stage.label}
                    </span>
                    <div className="col-span-6 h-2.5 overflow-hidden rounded-full bg-surface-subtle sm:col-span-7">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-accent to-lavender transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="col-span-2 text-right font-mono text-ink-muted">
                      {stage.durationMs}ms
                    </span>
                  </div>
                )
              })}
            </div>
          </Card>

          {/* Retrieved Chunk Inspector */}
          <Card className="p-5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold text-ink">
                  Retrieved Chunk Inspector (Top-{config.topK})
                </h2>
                <p className="text-xs text-ink-subtle">
                  Ranked by illustrative cosine + BM25 similarity score
                </p>
              </div>
              <Badge variant="accent">{retrievedChunks.length} chunks</Badge>
            </div>

            <div className="mt-4 space-y-3">
              {retrievedChunks.map((chunk, idx) => (
                <div
                  key={chunk.id}
                  className="rounded-2xl border border-line bg-canvas p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-accent">
                        #{idx + 1}
                      </span>
                      <span className="truncate text-xs font-semibold text-ink sm:text-sm">
                        {chunk.documentName}
                      </span>
                      <span className="text-[11px] text-ink-subtle">
                        · Chunk {chunk.chunkIndex}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11px] text-ink-subtle">
                        {chunk.tokens} tok
                      </span>
                      <Badge variant="success">Score {chunk.score.toFixed(2)}</Badge>
                    </div>
                  </div>
                  <p className="mt-2.5 text-xs leading-relaxed text-ink-muted sm:text-sm">
                    {chunk.content}
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {chunk.matchedTerms.map((term) => (
                      <span
                        key={term}
                        className="rounded-md bg-accent-soft/70 px-2 py-0.5 font-mono text-[10px] font-medium text-accent"
                      >
                        {term}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>

      {/* Mobile Bottom Sheet for RAG Controls */}
      <Sheet
        open={configSheetOpen}
        onClose={() => setConfigSheetOpen(false)}
        side="bottom"
        title="RAG Parameters"
        subtitle="Adjust chunking, Top-K & prompt template"
      >
        {renderControls()}
      </Sheet>
    </div>
  )
}
