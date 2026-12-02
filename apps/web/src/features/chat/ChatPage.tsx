import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import {
  AlertCircle,
  BookOpen,
  ChevronRight,
  FileText,
  History,
  Menu,
  MessageSquarePlus,
  Paperclip,
  PanelRightClose,
  PanelRightOpen,
  RotateCcw,
  SendHorizontal,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react'
import Markdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Sheet } from '@/components/ui/Sheet'
import { useAppState } from '@/context/useAppState'
import { SUGGESTED_QUESTIONS } from '@/data/demoData'
import { cn } from '@/lib/cn'
import type {
  ChatAttachment,
  ChatMessage,
  Citation,
  Conversation,
  DocumentFileType,
} from '@/types'

function buildDemoAssistantReply(
  query: string,
  citationsPool: Citation[],
): Omit<ChatMessage, 'id' | 'role' | 'createdAt'> {
  const lower = query.toLowerCase()
  const matched = citationsPool.filter(
    (c) =>
      lower.includes('soc') ||
      lower.includes('security') ||
      lower.includes('encrypt')
      ? c.documentName.includes('SOC2')
      : lower.includes('kpi') || lower.includes('mobile') || lower.includes('q4')
        ? c.documentName.includes('Strategy')
        : true,
  )

  const selectedCitations = (matched.length > 0 ? matched : citationsPool).slice(0, 2).map(
    (c, idx) => ({
      ...c,
      index: idx + 1,
    }),
  )

  return {
    latencyMs: 680 + Math.floor(Math.random() * 260),
    tokenUsage: {
      input: 1050 + query.length * 3,
      output: 190,
    },
    content: `Here is a grounded summary based on your indexed demo documents:

- **Primary Finding**: ContextAI retrieves the top matching passages using hybrid dense + BM25 scoring and grounds each claim with verifiable citations [1].
- **Traceability**: Click any citation badge or source card below to inspect the exact chunk excerpt and similarity score${selectedCitations.length > 1 ? ' [2]' : ''}.

\`\`\`json
{
  "mode": "interactive_demo",
  "retrieval": "hybrid_rrf",
  "citations_returned": ${selectedCitations.length}
}
\`\`\`

*Note: This response is generated locally using illustrative demo data.*`,
    citations: selectedCitations,
  }
}

export function ChatPage() {
  const { conversations, setConversations, documents } = useAppState()
  const [activeConvId, setActiveConvId] = useState<string>(conversations[0]?.id ?? '')
  const [historyOpenDesktop, setHistoryOpenDesktop] = useState(true)
  const [historySheetOpen, setHistorySheetOpen] = useState(false)
  const [inspectorOpenDesktop, setInspectorOpenDesktop] = useState(true)
  const [inspectorSheetOpen, setInspectorSheetOpen] = useState(false)
  const [selectedCitation, setSelectedCitation] = useState<Citation | null>(
    conversations[0]?.messages[1]?.citations?.[0] ?? null,
  )

  const [draft, setDraft] = useState('')
  const [attachments, setAttachments] = useState<ChatAttachment[]>([])
  const [isGenerating, setIsGenerating] = useState(false)
  const [simulateErrorNext, setSimulateErrorNext] = useState(false)

  const fileInputRef = useRef<HTMLInputElement>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const activeConversation =
    conversations.find((c) => c.id === activeConvId) ?? conversations[0] ?? null

  const allDemoCitations: Citation[] = documents.slice(0, 4).map((doc, idx) => ({
    id: `dyn-cit-${doc.id}`,
    index: idx + 1,
    documentId: doc.id,
    documentName: doc.name,
    fileType: doc.fileType,
    pageOrSection: `Chunk #${idx + 1} · Demo Excerpt`,
    score: Number((0.94 - idx * 0.04).toFixed(2)),
    chunkId: `chunk-0${idx + 1}4`,
    excerpt: doc.excerpts[0] ?? doc.summary,
  }))

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [activeConversation?.messages.length, isGenerating])

  const handleNewConversation = () => {
    const newConv: Conversation = {
      id: `conv-${Date.now()}`,
      title: 'New Knowledge Session',
      updatedAt: 'Just now',
      preview: 'Ask a question across your connected documents...',
      isDemo: true,
      messages: [],
    }
    setConversations((prev) => [newConv, ...prev])
    setActiveConvId(newConv.id)
    setSelectedCitation(null)
    setHistorySheetOpen(false)
  }

  const handleDeleteConversation = (id: string) => {
    setConversations((prev) => {
      const next = prev.filter((c) => c.id !== id)
      if (activeConvId === id) {
        setActiveConvId(next[0]?.id ?? '')
      }
      return next
    })
    toast.success('Conversation removed')
  }

  const handleFileAttach = (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files?.length) return
    const nextAttachments: ChatAttachment[] = Array.from(files).map((file, idx) => {
      const ext = file.name.split('.').pop()?.toUpperCase()
      const fileType: DocumentFileType =
        ext === 'PDF' || ext === 'DOCX' || ext === 'TXT' ? ext : 'TXT'
      const kb = Math.max(1, Math.round(file.size / 1024))
      return {
        id: `att-${Date.now()}-${idx}`,
        name: file.name,
        fileType,
        sizeLabel: kb > 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`,
      }
    })
    setAttachments((prev) => [...prev, ...nextAttachments])
    e.target.value = ''
  }

  const sendMessage = (textOverride?: string) => {
    const trimmed = (textOverride ?? draft).trim()
    if (!trimmed || isGenerating) return

    let targetConvId = activeConversation?.id
    if (!targetConvId) {
      const created: Conversation = {
        id: `conv-${Date.now()}`,
        title: trimmed.slice(0, 42),
        updatedAt: 'Just now',
        preview: trimmed,
        isDemo: true,
        messages: [],
      }
      setConversations((prev) => [created, ...prev])
      targetConvId = created.id
      setActiveConvId(created.id)
    }

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      role: 'user',
      content: trimmed,
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      attachments: attachments.length > 0 ? attachments : undefined,
    }

    setConversations((prev) =>
      prev.map((c) =>
        c.id === targetConvId
          ? {
              ...c,
              title: c.messages.length === 0 ? trimmed.slice(0, 42) : c.title,
              updatedAt: 'Just now',
              preview: trimmed,
              messages: [...c.messages, userMsg],
            }
          : c,
      ),
    )

    setDraft('')
    setAttachments([])
    setIsGenerating(true)

    const shouldFail = simulateErrorNext
    if (shouldFail) setSimulateErrorNext(false)

    window.setTimeout(() => {
      const assistantMsg: ChatMessage = shouldFail
        ? {
            id: `msg-${Date.now() + 1}`,
            role: 'assistant',
            createdAt: new Date().toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            }),
            content:
              'Simulated retrieval timeout while querying the demo vector index. Please retry.',
            isError: true,
          }
        : {
            id: `msg-${Date.now() + 1}`,
            role: 'assistant',
            createdAt: new Date().toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            }),
            ...buildDemoAssistantReply(trimmed, allDemoCitations),
          }

      setConversations((prev) =>
        prev.map((c) =>
          c.id === targetConvId
            ? {
                ...c,
                updatedAt: 'Just now',
                preview: assistantMsg.content.slice(0, 68),
                messages: [...c.messages, assistantMsg],
              }
            : c,
        ),
      )

      if (assistantMsg.citations?.[0]) {
        setSelectedCitation(assistantMsg.citations[0])
      }
      setIsGenerating(false)
    }, 650)
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    sendMessage()
  }

  const handleRetryMessage = (failedMsgId: string) => {
    if (!activeConversation || isGenerating) return
    const idx = activeConversation.messages.findIndex((m) => m.id === failedMsgId)
    const previousUserMsg =
      idx > 0 ? activeConversation.messages[idx - 1] : undefined
    const promptText = previousUserMsg?.content || 'Summarize hybrid retrieval'

    setConversations((prev) =>
      prev.map((c) =>
        c.id === activeConversation.id
          ? { ...c, messages: c.messages.filter((m) => m.id !== failedMsgId) }
          : c,
      ),
    )

    setIsGenerating(true)
    window.setTimeout(() => {
      const recovered: ChatMessage = {
        id: `msg-${Date.now()}`,
        role: 'assistant',
        createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        ...buildDemoAssistantReply(promptText, allDemoCitations),
      }
      setConversations((prev) =>
        prev.map((c) =>
          c.id === activeConversation.id
            ? { ...c, messages: [...c.messages, recovered] }
            : c,
        ),
      )
      if (recovered.citations?.[0]) {
        setSelectedCitation(recovered.citations[0])
      }
      setIsGenerating(false)
    }, 550)
  }

  const openCitationInspector = (citation: Citation) => {
    setSelectedCitation(citation)
    if (window.innerWidth < 1280) {
      setInspectorSheetOpen(true)
    } else {
      setInspectorOpenDesktop(true)
    }
  }

  const renderConversationList = () => (
    <div className="flex h-full flex-col">
      <div className="p-3">
        <Button onClick={handleNewConversation} className="w-full justify-start">
          <MessageSquarePlus className="h-4 w-4" />
          <span>New Conversation</span>
        </Button>
      </div>
      <div className="flex-1 space-y-1 overflow-y-auto px-3 pb-4">
        {conversations.length === 0 ? (
          <p className="px-2 py-6 text-center text-xs text-ink-subtle">
            No conversations yet.
          </p>
        ) : (
          conversations.map((conv) => {
            const active = conv.id === activeConversation?.id
            return (
              <div
                key={conv.id}
                className={cn(
                  'group flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 transition-colors',
                  active
                    ? 'bg-accent-soft text-accent'
                    : 'text-ink-muted hover:bg-surface-subtle hover:text-ink',
                )}
              >
                <button
                  type="button"
                  onClick={() => {
                    setActiveConvId(conv.id)
                    setHistorySheetOpen(false)
                  }}
                  className="min-w-0 flex-1 text-left"
                >
                  <p className="truncate text-xs font-semibold sm:text-sm">
                    {conv.title}
                  </p>
                  <p className="mt-0.5 truncate text-[11px] text-ink-subtle">
                    {conv.updatedAt} · {conv.messages.length} msgs
                  </p>
                </button>
                <button
                  type="button"
                  aria-label={`Delete ${conv.title}`}
                  onClick={() => handleDeleteConversation(conv.id)}
                  className="rounded-lg p-1.5 text-ink-subtle opacity-70 hover:bg-surface hover:text-rose-600 md:opacity-0 md:group-hover:opacity-100"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            )
          })
        )}
      </div>
    </div>
  )

  const renderInspectorBody = () => {
    if (!selectedCitation) {
      return (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-surface-subtle text-ink-subtle">
            <BookOpen className="h-5 w-5" />
          </div>
          <p className="mt-3 text-sm font-medium text-ink">No source selected</p>
          <p className="mt-1 max-w-xs text-xs leading-relaxed text-ink-subtle">
            Select any citation card under an assistant response to inspect the
            retrieved passage and similarity score.
          </p>
        </div>
      )
    }

    return (
      <div className="space-y-4">
        <div className="rounded-2xl border border-line bg-canvas p-4">
          <div className="flex items-center justify-between gap-2">
            <Badge variant="accent">Citation [{selectedCitation.index}]</Badge>
            <span className="font-mono text-xs font-semibold text-emerald-700">
              Score {selectedCitation.score.toFixed(2)}
            </span>
          </div>
          <h3 className="mt-3 break-words text-sm font-semibold text-ink">
            {selectedCitation.documentName}
          </h3>
          <p className="mt-1 text-xs text-ink-subtle">
            {selectedCitation.pageOrSection} · {selectedCitation.chunkId}
          </p>
        </div>

        <div className="rounded-2xl border border-line bg-surface p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-subtle">
            Retrieved Passage
          </p>
          <p className="mt-2 text-sm leading-relaxed text-ink">
            “{selectedCitation.excerpt}”
          </p>
        </div>

        <div className="rounded-xl border border-violet-200/70 bg-lavender-soft/60 px-3.5 py-2.5 text-[11px] text-violet-800">
          Demo Mode: Similarity scores and chunk offsets represent illustrative RAG
          metadata.
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-full min-w-0 flex-1 overflow-hidden">
      {/* Desktop Collapsible Conversation Sidebar */}
      {historyOpenDesktop && (
        <aside className="hidden w-64 shrink-0 flex-col border-r border-line bg-surface/80 lg:flex xl:w-72">
          <div className="flex h-14 items-center justify-between border-b border-line px-4">
            <span className="text-xs font-semibold uppercase tracking-wider text-ink-subtle">
              Conversations
            </span>
            <Badge variant="demo">Demo</Badge>
          </div>
          {renderConversationList()}
        </aside>
      )}

      {/* Central Chat Column */}
      <section className="flex min-w-0 flex-1 flex-col bg-canvas">
        {/* Chat Header */}
        <header className="flex h-14 shrink-0 items-center justify-between gap-2 border-b border-line bg-surface/90 px-3 backdrop-blur-md sm:px-5 pt-safe">
          <div className="flex min-w-0 items-center gap-2">
            {/* Mobile History Trigger */}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setHistorySheetOpen(true)}
              aria-label="Open conversations"
              className="lg:hidden"
            >
              <Menu className="h-4.5 w-4.5" />
            </Button>
            {/* Desktop History Toggle */}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setHistoryOpenDesktop((v) => !v)}
              aria-label="Toggle conversation sidebar"
              className="hidden lg:inline-flex"
            >
              <History className="h-4 w-4" />
            </Button>

            <div className="min-w-0">
              <h1 className="truncate text-sm font-semibold text-ink sm:text-base">
                {activeConversation?.title ?? 'New Knowledge Session'}
              </h1>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSimulateErrorNext((v) => !v)}
              className={cn(
                'hidden sm:inline-flex text-xs',
                simulateErrorNext && 'bg-rose-50 text-rose-700',
              )}
              title="Toggle simulated error on next send"
            >
              {simulateErrorNext ? 'Error Next: ON' : 'Test Error State'}
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                if (window.innerWidth < 1280) {
                  setInspectorSheetOpen(true)
                } else {
                  setInspectorOpenDesktop((v) => !v)
                }
              }}
              className="gap-1.5"
            >
              {inspectorOpenDesktop ? (
                <PanelRightClose className="hidden h-4 w-4 xl:block" />
              ) : (
                <PanelRightOpen className="hidden h-4 w-4 xl:block" />
              )}
              <BookOpen className="h-4 w-4 xl:hidden" />
              <span className="hidden sm:inline">Sources</span>
            </Button>
          </div>
        </header>

        {/* Scrollable Message Thread */}
        <div className="flex-1 overflow-y-auto px-3 py-5 sm:px-6">
          <div className="mx-auto max-w-3xl space-y-6">
            {!activeConversation || activeConversation.messages.length === 0 ? (
              <div className="py-8 sm:py-14">
                <div className="mx-auto max-w-xl text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-soft text-accent">
                    <Sparkles className="h-6 w-6" />
                  </div>
                  <h2 className="mt-4 text-xl font-semibold tracking-tight text-ink sm:text-2xl">
                    Ask anything about your knowledge base
                  </h2>
                  <p className="mt-2 text-sm text-ink-muted">
                    Answers include inline citations linked to the {documents.length}{' '}
                    demo documents in your library.
                  </p>
                </div>

                <div className="mt-7 grid gap-2.5 sm:grid-cols-2">
                  {SUGGESTED_QUESTIONS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => sendMessage(q)}
                      className="flex items-start justify-between gap-3 rounded-2xl border border-line bg-surface p-4 text-left text-xs font-medium leading-relaxed text-ink transition-colors hover:border-accent/50 hover:bg-accent-soft/30 sm:text-sm"
                    >
                      <span>{q}</span>
                      <ChevronRight className="mt-0.5 h-4 w-4 shrink-0 text-ink-subtle" />
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              activeConversation.messages.map((msg) => (
                <div
                  key={msg.id}
                  className={cn(
                    'flex flex-col',
                    msg.role === 'user' ? 'items-end' : 'items-start',
                  )}
                >
                  {msg.role === 'user' ? (
                    <div className="max-w-[88%] space-y-2 sm:max-w-[78%]">
                      {msg.attachments && msg.attachments.length > 0 && (
                        <div className="flex flex-wrap justify-end gap-1.5">
                          {msg.attachments.map((att) => (
                            <span
                              key={att.id}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-2.5 py-1 text-xs text-ink-muted"
                            >
                              <FileText className="h-3.5 w-3.5 text-accent" />
                              <span className="max-w-[160px] truncate">{att.name}</span>
                            </span>
                          ))}
                        </div>
                      )}
                      <div className="rounded-2xl rounded-tr-sm bg-accent px-4 py-3 text-sm leading-relaxed text-white shadow-xs">
                        {msg.content}
                      </div>
                    </div>
                  ) : msg.isError ? (
                    <div className="w-full rounded-2xl border border-rose-200 bg-rose-50/70 p-4">
                      <div className="flex items-start gap-3">
                        <AlertCircle className="mt-0.5 h-4.5 w-4.5 shrink-0 text-rose-600" />
                        <div className="flex-1">
                          <p className="text-sm font-medium text-rose-900">
                            {msg.content}
                          </p>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleRetryMessage(msg.id)}
                            className="mt-3 border-rose-200 bg-white text-rose-700 hover:bg-rose-50"
                          >
                            <RotateCcw className="h-3.5 w-3.5" />
                            <span>Retry Query</span>
                          </Button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="w-full rounded-2xl border border-line bg-surface p-4 sm:p-5">
                      <div className="mb-2 flex items-center justify-between gap-2 text-[11px] text-ink-subtle">
                        <span className="font-semibold text-ink">ContextAI</span>
                        <span>
                          {msg.createdAt}
                          {msg.latencyMs ? ` · ${msg.latencyMs}ms (demo)` : ''}
                        </span>
                      </div>

                      <div className="chat-prose">
                        <Markdown remarkPlugins={[remarkGfm]}>{msg.content}</Markdown>
                      </div>

                      {msg.citations && msg.citations.length > 0 && (
                        <div className="mt-4 border-t border-line pt-3">
                          <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-ink-subtle">
                            Sources ({msg.citations.length})
                          </p>
                          <div className="grid gap-2 sm:grid-cols-2">
                            {msg.citations.map((cit) => {
                              const isSelected = selectedCitation?.id === cit.id
                              return (
                                <button
                                  key={cit.id}
                                  type="button"
                                  onClick={() => openCitationInspector(cit)}
                                  className={cn(
                                    'flex items-start justify-between gap-2 rounded-xl border p-2.5 text-left transition-colors',
                                    isSelected
                                      ? 'border-accent bg-accent-soft/45'
                                      : 'border-line bg-canvas hover:border-line-strong',
                                  )}
                                >
                                  <div className="min-w-0">
                                    <div className="flex items-center gap-1.5">
                                      <span className="font-mono text-[11px] font-semibold text-accent">
                                        [{cit.index}]
                                      </span>
                                      <span className="truncate text-xs font-medium text-ink">
                                        {cit.documentName}
                                      </span>
                                    </div>
                                    <p className="mt-0.5 truncate text-[11px] text-ink-subtle">
                                      {cit.pageOrSection}
                                    </p>
                                  </div>
                                  <Badge variant="accent" className="shrink-0">
                                    {cit.score.toFixed(2)}
                                  </Badge>
                                </button>
                              )
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))
            )}

            {isGenerating && (
              <div className="rounded-2xl border border-line bg-surface p-4">
                <div className="flex items-center gap-2.5 text-xs font-medium text-ink-muted">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-accent" />
                  <span>Retrieving top chunks & synthesizing grounded answer…</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Sticky Message Composer */}
        <div className="shrink-0 border-t border-line bg-surface/95 px-3 pt-2.5 pb-[calc(4.25rem+env(safe-area-inset-bottom))] backdrop-blur-md md:px-6 md:pb-4">
          <form onSubmit={handleSubmit} className="mx-auto max-w-3xl">
            {attachments.length > 0 && (
              <div className="mb-2 flex flex-wrap gap-1.5">
                {attachments.map((att) => (
                  <span
                    key={att.id}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface-subtle px-2.5 py-1 text-xs text-ink"
                  >
                    <FileText className="h-3.5 w-3.5 text-accent" />
                    <span className="max-w-[150px] truncate">{att.name}</span>
                    <button
                      type="button"
                      aria-label={`Remove ${att.name}`}
                      onClick={() =>
                        setAttachments((prev) => prev.filter((a) => a.id !== att.id))
                      }
                      className="text-ink-subtle hover:text-ink"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}

            <div className="flex items-end gap-2 rounded-2xl border border-line-strong bg-surface p-2 shadow-xs focus-within:border-accent">
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.txt,.docx"
                multiple
                onChange={handleFileAttach}
                className="hidden"
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Attach document"
                onClick={() => fileInputRef.current?.click()}
                className="shrink-0 text-ink-muted"
              >
                <Paperclip className="h-4.5 w-4.5" />
              </Button>

              <textarea
                rows={1}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault()
                    sendMessage()
                  }
                }}
                placeholder="Ask about your documents…"
                className="max-h-32 min-h-[42px] flex-1 resize-none bg-transparent py-2.5 text-sm leading-snug text-ink placeholder:text-ink-subtle focus:outline-none"
              />

              <Button
                type="submit"
                size="icon"
                disabled={!draft.trim() || isGenerating}
                aria-label="Send message"
                className="shrink-0"
              >
                <SendHorizontal className="h-4.5 w-4.5" />
              </Button>
            </div>
          </form>
        </div>
      </section>

      {/* Desktop Right-Side Source Inspector (docked on xl+, slide-over Sheet below xl) */}
      {inspectorOpenDesktop && (
        <aside className="hidden w-80 shrink-0 flex-col border-l border-line bg-surface/85 xl:flex xl:w-96">
          <div className="flex h-14 items-center justify-between border-b border-line px-4">
            <span className="text-xs font-semibold uppercase tracking-wider text-ink-subtle">
              Source Inspector
            </span>
            <button
              type="button"
              onClick={() => setInspectorOpenDesktop(false)}
              aria-label="Close source inspector"
              className="rounded-lg p-1.5 text-ink-subtle hover:bg-surface-subtle hover:text-ink"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-4">{renderInspectorBody()}</div>
        </aside>
      )}

      {/* Mobile Conversation History Sheet */}
      <Sheet
        open={historySheetOpen}
        onClose={() => setHistorySheetOpen(false)}
        side="left"
        title="Conversations"
        subtitle="Demo workspace history"
      >
        {renderConversationList()}
      </Sheet>

      {/* Mobile Source Inspector Bottom Sheet */}
      <Sheet
        open={inspectorSheetOpen}
        onClose={() => setInspectorSheetOpen(false)}
        side="bottom"
        title="Source Citation Inspector"
        subtitle={selectedCitation?.documentName ?? 'Select a citation to inspect'}
      >
        {renderInspectorBody()}
      </Sheet>
    </div>
  )
}
