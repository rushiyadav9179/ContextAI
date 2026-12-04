import { useEffect, useRef, useState } from 'react'
import {
  ArrowUp,
  BookOpen,
  History,
  Paperclip,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react'

import { Link } from 'react-router-dom'
import Markdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

import { Sheet } from '@/components/ui/Sheet'
import { useAppState } from '@/context/useAppState'
import { askQuestion } from '@/services/ragService'

import type {
  ChatMessage,
  Citation,
  Conversation,
} from '@/types'

export function ChatPage() {

  const {
  conversations,
  setConversations,
  settings
} = useAppState()

  const [activeId, setActiveId] =
    useState(conversations[0]?.id ?? '')

  const [draft, setDraft] = useState('')
  const [loading, setLoading] = useState(false)
  const [historyOpen, setHistoryOpen] = useState(false)

  const [selectedSources, setSelectedSources] =
    useState<Citation[] | null>(null)

  const endRef = useRef<HTMLDivElement>(null)

  const activeConversation =
    conversations.find(c => c.id === activeId)

  const messages = activeConversation?.messages ?? []

  useEffect(() => {
    endRef.current?.scrollIntoView({
      behavior: 'smooth'
    })
  }, [messages.length, loading])

  function newChat() {
    setActiveId('')
    setDraft('')
    setHistoryOpen(false)
    setSelectedSources(null)
  }

  function deleteChat(id: string) {

    setConversations(prev =>
      prev.filter(c => c.id !== id)
    )

    if (activeId === id) {
      newChat()
    }
  }

  async function sendMessage() {

    const question = draft.trim()

    if (!question || loading) return

    const conversationId =
      activeConversation?.id ?? crypto.randomUUID()

    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content: question,
      createdAt: new Date().toLocaleTimeString()
    }

    if (!activeConversation) {

      const conversation: Conversation = {
        id: conversationId,
        title: question.slice(0, 50),
        updatedAt: 'Just now',
        preview: question,
        messages: [userMessage],
        isDemo: false
      }

      setConversations(prev => [
        conversation,
        ...prev
      ])

      setActiveId(conversationId)

    } else {

      setConversations(prev =>
        prev.map(c =>
          c.id === conversationId
            ? {
                ...c,
                messages: [...c.messages, userMessage]
              }
            : c
        )
      )
    }

    setDraft('')
    setLoading(true)

    try {

      const result = await askQuestion(
  question,
  settings.ragDefaults.topK
)

      const citations: Citation[] =
        result.citations.map(c => ({
          id: c.chunkId,
          index: c.index,
          documentId: c.documentId,
          documentName: c.source,
          fileType: c.source.toLowerCase().endsWith('.pdf')
            ? 'PDF'
            : 'TXT',
          pageOrSection: `Chunk ${c.chunkIndex + 1}`,
          score: c.score,
          excerpt: c.excerpt,
          chunkId: c.chunkId
        }))

      const assistantMessage: ChatMessage = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: result.answer,
        createdAt: new Date().toLocaleTimeString(),
        citations,
        latencyMs: result.latencyMs,

        tokenUsage: result.tokenUsage
          ? {
              input: result.tokenUsage.input_tokens,
              output: result.tokenUsage.output_tokens
            }
          : undefined
      }

      setConversations(prev =>
        prev.map(c =>
          c.id === conversationId
            ? {
                ...c,
                updatedAt: 'Just now',
                preview: result.answer.slice(0, 80),
                messages: [...c.messages, assistantMessage]
              }
            : c
        )
      )

    } catch (error) {

      const errorMessage: ChatMessage = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: error instanceof Error
          ? error.message
          : 'Something went wrong. Please try again.',
        createdAt: new Date().toLocaleTimeString(),
        isError: true
      }

      setConversations(prev =>
        prev.map(c =>
          c.id === conversationId
            ? {
                ...c,
                messages: [...c.messages, errorMessage]
              }
            : c
        )
      )

    } finally {
      setLoading(false)
    }
  }

  return (

    <section className="flex h-full min-h-0 flex-col bg-canvas">

      {/* Minimal header */}

      <header className="flex h-14 shrink-0 items-center justify-between px-4 sm:px-6">

        <button
          onClick={() => setHistoryOpen(true)}
          className="flex items-center gap-2 rounded-lg p-2 text-sm text-ink-muted hover:bg-surface-subtle"
        >
          <History size={18} />
          <span>History</span>
        </button>

        <button
          onClick={newChat}
          disabled={loading}
          className="flex items-center gap-2 rounded-xl border border-line bg-surface px-3 py-2 text-sm hover:bg-surface-subtle disabled:opacity-40"
        >
          <Plus size={16} />
          New chat
        </button>

      </header>

      {/* Conversation area */}

      <div className="min-h-0 flex-1 overflow-y-auto px-4 sm:px-8">

        {messages.length === 0 ? (

          <div className="flex min-h-full flex-col items-center justify-center pb-12 text-center">

            <div className="mb-6 rounded-3xl bg-accent-soft p-5 text-accent">
              <Sparkles size={32} />
            </div>

            <h1 className="font-serif text-4xl tracking-tight sm:text-5xl">
              Ask your documents.
            </h1>

            <p className="mt-3 max-w-md text-sm leading-relaxed text-ink-muted sm:text-base">
              Find answers in the knowledge that matters to you.
            </p>

            <Link
              to="/library"
              className="mt-6 flex items-center gap-2 rounded-xl border border-line bg-surface px-4 py-3 text-sm text-ink-muted hover:border-accent"
            >
              <Plus size={16} />
              Manage documents
            </Link>

          </div>

        ) : (

          <div className="mx-auto max-w-3xl space-y-8 py-8">

            {messages.map(message => (

              <div key={message.id}>

                {message.role === 'user' ? (

                  <div className="flex justify-end">

                    <div className="max-w-[85%] whitespace-pre-wrap break-words rounded-2xl bg-accent-soft px-5 py-3 text-sm leading-relaxed sm:text-base">
                      {message.content}
                    </div>

                  </div>

                ) : (

                  <div className="min-w-0">

                    <div className="mb-3 flex items-center gap-2 text-sm font-semibold">
                      <Sparkles size={18} className="text-accent" />
                      ContextAI
                    </div>

                    <div className={
                      message.isError
                        ? 'text-sm text-rose-600'
                        : 'chat-prose'
                    }>
                      <Markdown remarkPlugins={[remarkGfm]}>
                        {message.content}
                      </Markdown>
                    </div>

                    {!!message.citations?.length && (

                      <button
                        onClick={() =>
                          setSelectedSources(
                            message.citations ?? []
                          )
                        }
                        className="mt-4 flex items-center gap-2 rounded-lg border border-line px-3 py-2 text-xs text-ink-muted hover:bg-surface-subtle"
                      >
                        <BookOpen size={14} />

                        View sources ({message.citations.length})

                      </button>
                    )}

                  </div>

                )}

              </div>

            ))}

            {loading && (

              <div
                role="status"
                className="flex items-center gap-3 text-sm text-ink-muted"
              >
                <span className="h-2 w-2 animate-pulse rounded-full bg-accent" />

                Searching your knowledge...

              </div>

            )}

            <div ref={endRef} />

          </div>
        )}

      </div>

      {/* Question input */}

      <div className="shrink-0 px-4 pb-[calc(4.75rem+env(safe-area-inset-bottom))] pt-3 md:pb-6">

        <form
          onSubmit={e => {
            e.preventDefault()
            void sendMessage()
          }}
          className="mx-auto max-w-3xl"
        >

          <div className="rounded-2xl border border-line-strong bg-surface p-3 shadow-sm focus-within:border-accent">

            <textarea
              rows={2}
              maxLength={2000}
              value={draft}
              onChange={e => setDraft(e.target.value)}

              onKeyDown={e => {
                if (
                  e.key === 'Enter' &&
                  !e.shiftKey &&
                  !e.nativeEvent.isComposing
                ) {
                  e.preventDefault()
                  void sendMessage()
                }
              }}

              placeholder="Ask anything about your documents..."
              className="w-full resize-none bg-transparent px-2 py-2 text-sm outline-none placeholder:text-ink-subtle sm:text-base"
            />

            <div className="flex items-center justify-between">

              <Link
                to="/library"
                className="flex items-center gap-2 rounded-lg p-2 text-xs text-ink-muted hover:bg-surface-subtle"
              >
                <Paperclip size={17} />
                Documents
              </Link>

              <button
                type="submit"
                aria-label="Send question"
                disabled={!draft.trim() || loading}
                className="rounded-xl bg-accent p-2.5 text-white hover:bg-accent-hover disabled:opacity-40"
              >
                <ArrowUp size={20} />
              </button>

            </div>

          </div>

          <p className="mt-3 text-center text-[11px] text-ink-subtle">
            AI answers are based on retrieved document content.
          </p>

        </form>

      </div>

      {/* Conversation history */}

      <Sheet
        open={historyOpen}
        onClose={() => setHistoryOpen(false)}
        side="left"
        title="Chat history"
      >

        <div className="space-y-2">

          {conversations.length === 0 && (
            <p className="py-8 text-center text-sm text-ink-subtle">
              No conversations yet.
            </p>
          )}

          {conversations.map(conversation => (

            <div
              key={conversation.id}
              className="flex items-center gap-2 rounded-xl p-3 hover:bg-surface-subtle"
            >

              <button
                disabled={loading}
                onClick={() => {
                  setActiveId(conversation.id)
                  setHistoryOpen(false)
                  setSelectedSources(null)
                }}
                className="min-w-0 flex-1 truncate text-left text-sm"
              >
                {conversation.title}
              </button>

              <button
                disabled={loading}
                aria-label="Delete conversation"
                onClick={() => deleteChat(conversation.id)}
                className="p-2 text-ink-subtle hover:text-rose-600"
              >
                <Trash2 size={15} />
              </button>

            </div>

          ))}

        </div>

      </Sheet>

      {/* Sources — visible only on request */}

      <Sheet
        open={selectedSources !== null}
        onClose={() => setSelectedSources(null)}
        side="bottom"
        title="Retrieved sources"
      >

        <div className="mx-auto max-w-3xl space-y-4">

          {selectedSources?.map(source => (

            <div
              key={source.id}
              className="rounded-xl border border-line p-4"
            >

              <p className="break-words text-sm font-semibold">
                [{source.index}] {source.documentName}
              </p>

              <p className="mt-1 text-xs text-ink-subtle">
                {source.pageOrSection}
              </p>

              <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-relaxed text-ink-muted">
                {source.excerpt}
              </p>

              <details className="mt-3 text-xs text-ink-subtle">

                <summary className="cursor-pointer">
                  Technical details
                </summary>

                <p className="mt-2">
                  Cosine similarity: {source.score.toFixed(4)}
                </p>

                <p className="mt-1 break-all">
                  Chunk ID: {source.chunkId}
                </p>

              </details>

            </div>

          ))}

        </div>

      </Sheet>

    </section>
  )
}