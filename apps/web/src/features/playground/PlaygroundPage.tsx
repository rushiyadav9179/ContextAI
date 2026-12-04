import { useState } from 'react'
import { useAppState } from '@/context/useAppState'

import {
  Play,
  LoaderCircle,
  CheckCircle2,
  ArrowDown,
  FlaskConical,
} from 'lucide-react'

import Markdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

import {
  askQuestion,
  searchKnowledge,
  type RagResponse,
  type SearchResponse,
} from '@/services/ragService'

type Tab = 'retrieval' | 'tokens' | 'workflow' | 'answer'
type Mode = 'search' | 'rag'

const TABS: { id: Tab; label: string }[] = [
  { id: 'retrieval', label: 'Retrieval' },
  { id: 'tokens', label: 'Tokens' },
  { id: 'workflow', label: 'Workflow' },
  { id: 'answer', label: 'Answer' },
]

export function PlaygroundPage() {

  const [query, setQuery] = useState('')
  const { settings } = useAppState()

const [topK, setTopK] =
  useState(settings.ragDefaults.topK)

  const [mode, setMode] = useState<Mode>('rag')
  const [tab, setTab] = useState<Tab>('retrieval')

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [ragResult, setRagResult] =
    useState<RagResponse | null>(null)

  const [searchResult, setSearchResult] =
    useState<SearchResponse | null>(null)

  // Execute selected analysis mode
  async function runAnalysis() {

    const question = query.trim()

    if (!question || loading) return

    setLoading(true)
    setError(null)
    setRagResult(null)
    setSearchResult(null)
    setTab('retrieval')

    try {

      if (mode === 'search') {

        const result = await searchKnowledge(
          question,
          topK
        )

        setSearchResult(result)

      } else {

        const result = await askQuestion(
          question,
          topK
        )

        setRagResult(result)
      }

    } catch (error) {

      setError(
        error instanceof Error
          ? error.message
          : 'Analysis failed'
      )

    } finally {
      setLoading(false)
    }
  }

  // Normalize search results and RAG citations
  const chunks = searchResult
    ? searchResult.results.map(chunk => ({
        id: chunk.id,
        source: chunk.metadata.source,
        index: chunk.metadata.chunkIndex,
        score: chunk.score,
        content: chunk.text
      }))
    : (ragResult?.citations ?? []).map(chunk => ({
        id: chunk.chunkId,
        source: chunk.source,
        index: chunk.chunkIndex,
        score: chunk.score,
        content: chunk.excerpt
      }))

  const latency =
    ragResult?.latencyMs ??
    searchResult?.latencyMs

  const highestScore =
    ragResult?.highestScore ??
    searchResult?.results[0]?.score

  const hasResult =
    ragResult !== null || searchResult !== null

  return (

    <section className="mx-auto max-w-5xl px-4 py-8 sm:px-8 sm:py-12">

      {/* Header */}

      <header className="mb-8">

        <div className="mb-4 inline-flex rounded-xl bg-accent-soft p-3 text-accent">

          <FlaskConical size={23} />

        </div>

        <h1 className="font-serif text-4xl tracking-tight sm:text-5xl">
          RAG Studio
        </h1>

        <p className="mt-3 text-sm text-ink-muted sm:text-base">
          Explore how your knowledge becomes answers.
        </p>

      </header>

      {/* Query configuration */}

      <form
        onSubmit={event => {
          event.preventDefault()
          void runAnalysis()
        }}
        className="space-y-5 rounded-2xl border border-line bg-surface p-5 sm:p-6"
      >

        <div>

          <label
            htmlFor="studio-query"
            className="mb-2 block text-sm font-medium"
          >
            Test query
          </label>

          <textarea
            id="studio-query"
            rows={2}
            maxLength={2000}
            value={query}
            disabled={loading}
            onChange={event => setQuery(event.target.value)}
            placeholder="Enter a question to analyze..."
            className="w-full resize-none rounded-xl border border-line bg-canvas p-3 text-sm outline-none focus:border-accent"
          />

        </div>

        {/* Execution mode */}

        <div>

          <p className="mb-2 text-sm font-medium">
            Execution mode
          </p>

          <div className="flex flex-wrap gap-2">

            {([
              ['search', 'Search only'],
              ['rag', 'Full RAG']
            ] as const).map(([id, label]) => (

              <button
                key={id}
                type="button"
                disabled={loading}
                aria-pressed={mode === id}
                onClick={() => setMode(id)}
                className={`rounded-lg border px-4 py-2 text-sm ${
                  mode === id
                    ? 'border-accent bg-accent-soft text-accent'
                    : 'border-line text-ink-muted'
                }`}
              >
                {label}
              </button>

            ))}

          </div>

        </div>

        {/* Top-K slider */}

        <div>

          <div className="mb-3 flex items-center justify-between">

            <label
              htmlFor="top-k"
              className="text-sm font-medium"
            >
              Top-K retrieval
            </label>

            <span className="rounded-md bg-accent-soft px-2 py-1 text-xs text-accent">
              {topK} chunks
            </span>

          </div>

          <input
            id="top-k"
            type="range"
            min={1}
            max={10}
            value={topK}
            disabled={loading}
            onChange={event =>
              setTopK(Number(event.target.value))
            }
            className="w-full accent-accent"
          />

          <div className="flex justify-between text-xs text-ink-subtle">
            <span>1 chunk</span>
            <span>10 chunks</span>
          </div>

        </div>

        <button
          type="submit"
          disabled={loading || !query.trim()}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-5 py-3 text-sm font-medium text-white hover:bg-accent-hover disabled:opacity-50 sm:w-auto"
        >

          {loading
            ? <LoaderCircle size={17} className="animate-spin" />
            : <Play size={17} />
          }

          {loading ? 'Running analysis...' : 'Run analysis'}

        </button>

      </form>

      {/* Errors */}

      {error && (

        <div
          role="alert"
          className="mt-5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700"
        >
          {error}
        </div>

      )}

      {/* Loading */}

      {loading && (

        <div
          role="status"
          className="py-12 text-center text-sm text-ink-muted"
        >
          Processing your query...
        </div>

      )}

      {/* Results */}

      {hasResult && (

        <div className="mt-8 space-y-6">

          <p className="break-words text-xs text-ink-subtle">
            Results for: {ragResult?.question ?? searchResult?.query}
          </p>

          {/* Summary metrics */}

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">

            <div className="rounded-xl border border-line bg-surface p-4">

              <p className="text-xs text-ink-subtle">
                Response latency
              </p>

              <p className="mt-2 font-mono text-xl font-semibold">
                {latency !== undefined
                  ? `${(latency / 1000).toFixed(2)}s`
                  : '—'}
              </p>

            </div>

            <div className="rounded-xl border border-line bg-surface p-4">

              <p className="text-xs text-ink-subtle">
                Highest similarity
              </p>

              <p className="mt-2 font-mono text-xl font-semibold">
                {highestScore?.toFixed(4) ?? '—'}
              </p>

            </div>

            <div className="rounded-xl border border-line bg-surface p-4">

              <p className="text-xs text-ink-subtle">
                Generation tokens
              </p>

              <p className="mt-2 font-mono text-xl font-semibold">
                {ragResult?.tokenUsage?.total_tokens ?? '—'}
              </p>

            </div>

          </div>

          {/* Result navigation */}

          <div className="flex overflow-x-auto border-b border-line">

            {TABS.map(item => (

              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`shrink-0 border-b-2 px-4 py-3 text-sm ${
                  tab === item.id
                    ? 'border-accent font-medium text-accent'
                    : 'border-transparent text-ink-muted'
                }`}
              >
                {item.label}
              </button>

            ))}

          </div>

          {/* RETRIEVAL TAB */}

          {tab === 'retrieval' && (

            <div className="space-y-3">

              <h2 className="text-sm font-medium">
                {searchResult
                  ? 'Retrieved chunks'
                  : 'Context sources'}
                {' '}({chunks.length})
              </h2>

              {chunks.length === 0 && (

                <p className="py-8 text-center text-sm text-ink-subtle">
                  {ragResult?.generationSkipped
                    ? 'Generation skipped. Use Search only to inspect raw retrieval results.'
                    : 'No context available.'}
                </p>

              )}

              {chunks.map((chunk, index) => (

                <article
                  key={chunk.id}
                  className="rounded-xl border border-line bg-surface p-4"
                >

                  <div className="flex items-center justify-between gap-3">

                    <span className="text-sm font-semibold">
                      Rank {index + 1}
                    </span>

                    <span className="font-mono text-sm text-accent">
                      {chunk.score.toFixed(4)}
                    </span>

                  </div>

                  <p className="mt-2 break-all text-xs text-ink-subtle">
                    {chunk.source} · Chunk {chunk.index + 1}
                  </p>

                  <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-surface-muted">

                    <div
                      className="h-full rounded-full bg-accent"
                      style={{
                        width: `${Math.max(
                          0,
                          Math.min(100, chunk.score * 100)
                        )}%`
                      }}
                    />

                  </div>

                  <details className="mt-4">

                    <summary className="cursor-pointer text-sm text-ink-muted">
                      View extracted passage
                    </summary>

                    <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-relaxed">
                      {chunk.content}
                    </p>

                    <p className="mt-3 break-all font-mono text-xs text-ink-subtle">
                      ID: {chunk.id}
                    </p>

                  </details>

                </article>

              ))}

            </div>

          )}

          {/* TOKEN ANALYSIS TAB */}

          {tab === 'tokens' && (

            <div className="space-y-5">

              {!ragResult ? (

                <p className="py-8 text-center text-sm text-ink-subtle">
                  Run Full RAG to analyze generation tokens.
                </p>

              ) : (

                <>

                  <div className="grid grid-cols-2 gap-3">

                    {[
                      ['Actual input', ragResult.tokenUsage?.input_tokens],
                      ['Actual output', ragResult.tokenUsage?.output_tokens],
                      ['Total tokens', ragResult.tokenUsage?.total_tokens],
                      ['Estimated input', ragResult.tokenBudget?.estimatedInputTokens],
                      ['Estimated context', ragResult.tokenBudget?.estimatedContextTokens],
                      ['Dropped chunks', ragResult.tokenBudget?.droppedChunks],
                    ].map(([label, value]) => (

                      <div
                        key={label}
                        className="rounded-xl border border-line bg-surface p-4"
                      >

                        <p className="text-xs text-ink-subtle">
                          {label}
                        </p>

                        <p className="mt-2 font-mono text-xl font-semibold">
                          {value ?? '—'}
                        </p>

                      </div>

                    ))}

                  </div>

                  {ragResult.tokenBudget && (

                    <div className="rounded-xl border border-line bg-surface p-5">

                      <div className="flex justify-between gap-3 text-sm">

                        <span>Estimated input budget usage</span>

                        <span className="font-mono text-accent">
                          {ragResult.tokenBudget.budgetUtilization}%
                        </span>

                      </div>

                      <div className="mt-4 h-2 overflow-hidden rounded-full bg-surface-muted">

                        <div
                          className="h-full rounded-full bg-accent"
                          style={{
                            width: `${Math.max(
                              0,
                              Math.min(
                                100,
                                ragResult.tokenBudget.budgetUtilization
                              )
                            )}%`
                          }}
                        />

                      </div>

                      <p className="mt-3 text-xs text-ink-subtle">

                        {ragResult.tokenBudget.estimatedInputTokens}
                        {' / '}
                        {ragResult.tokenBudget.inputBudget}
                        {' estimated input tokens'}

                      </p>

                      <p className="mt-1 text-xs text-ink-subtle">
                        Reserved output:
                        {' '}
                        {ragResult.tokenBudget.reservedOutputTokens}
                        {' tokens'}
                      </p>

                    </div>

                  )}

                  {ragResult.generationSkipped && (

                    <p className="text-sm text-ink-muted">
                      Generation was skipped. No LLM generation tokens
                      were consumed. Embedding usage is separate.
                    </p>

                  )}

                </>

              )}

            </div>

          )}

          {/* LANGGRAPH WORKFLOW TAB */}

          {tab === 'workflow' && (

            <div>

              {!ragResult ? (

                <p className="py-8 text-center text-sm text-ink-subtle">
                  Run Full RAG to inspect the LangGraph workflow.
                </p>

              ) : (

                <div className="mx-auto max-w-md space-y-3">

                  <div className="rounded-xl border border-line p-3 text-center text-sm">
                    START
                  </div>

                  <ArrowDown
                    size={18}
                    className="mx-auto text-ink-subtle"
                  />

                  {ragResult.workflow.map((stage, index) => (

                    <div key={`${stage}-${index}`} className="space-y-3">

                      <div className="flex items-center gap-3 rounded-xl border border-line bg-surface p-4">

                        <CheckCircle2
                          size={19}
                          className="text-emerald-600"
                        />

                        <div className="flex-1">

                          <p className="text-sm font-medium capitalize">
                            {stage}
                          </p>

                          <p className="mt-1 text-xs text-ink-subtle">

                            {stage === 'retrieve'
                              ? 'Retrieve relevant document chunks'
                              : stage === 'evaluate'
                                ? 'Evaluate semantic relevance'
                                : stage === 'optimize'
                                  ? 'Select context within token budget'
                                  : stage === 'generate'
                                    ? 'Generate grounded AI answer'
                                    : stage === 'abstain'
                                      ? 'Skip generation'
                                      : 'Workflow operation'}

                          </p>

                        </div>

                      </div>

                      <ArrowDown
                        size={18}
                        className="mx-auto text-ink-subtle"
                      />

                    </div>

                  ))}

                  <div className="rounded-xl border border-line p-3 text-center text-sm">
                    END
                  </div>

                  <div className="rounded-xl bg-surface-subtle p-4 text-sm">

                    <p>
                      Relevance check:
                      {' '}
                      {ragResult.relevant ? 'Passed' : 'Not passed'}
                    </p>

                    <p className="mt-2">
                      Generation skipped:
                      {' '}
                      {ragResult.generationSkipped ? 'Yes' : 'No'}
                    </p>

                  </div>

                </div>

              )}

            </div>

          )}

          {/* GENERATED ANSWER TAB */}

          {tab === 'answer' && (

            <div className="rounded-xl border border-line bg-surface p-5">

              {ragResult ? (

                <div className="chat-prose">

                  <Markdown remarkPlugins={[remarkGfm]}>
                    {ragResult.answer}
                  </Markdown>

                </div>

              ) : (

                <p className="text-sm text-ink-subtle">
                  Search only does not generate an AI answer.
                </p>

              )}

            </div>

          )}

        </div>

      )}

      {/* Advanced configuration */}

      <details className="mt-8 rounded-xl border border-line bg-surface p-5">

        <summary className="cursor-pointer text-sm font-medium">
          Backend configuration
        </summary>

        <div className="mt-5 space-y-3 text-sm">

          {[
            ['Embedding provider', 'Google Gemini'],
            ['Embedding dimensions', '3072'],
            ['Vector database', 'Supabase PostgreSQL'],
            ['Vector extension', 'pgvector'],
            ['Similarity algorithm', 'Cosine similarity'],
            ['Chunking strategy', 'Recursive character splitting'],
            ['Chunk size', '500 characters'],
            ['Chunk overlap', '100 characters'],
            ['Relevance threshold', '0.55'],
            ['Input token budget', '2048 estimated tokens'],
            ['Maximum output', '1024 tokens'],
            ['AI orchestration', 'LangChain + LangGraph'],
          ].map(([label, value]) => (

            <div
              key={label}
              className="flex flex-wrap justify-between gap-2 border-b border-line pb-2"
            >

              <span className="text-ink-muted">
                {label}
              </span>

              <span className="font-medium">
                {value}
              </span>

            </div>

          ))}

          <p className="text-xs text-ink-subtle">
            Configuration reflects the current backend implementation.
            These values are read-only.
          </p>

        </div>

      </details>

    </section>
  )
}