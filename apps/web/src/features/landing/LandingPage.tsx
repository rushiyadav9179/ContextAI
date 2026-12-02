import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  BookOpenCheck,
  CheckCircle2,
  Cpu,
  FileSearch,
  FileText,
  FlaskConical,
  Layers,
  MessageSquare,
  ShieldCheck,
  Smartphone,
  Sparkles,
  UploadCloud,
} from 'lucide-react'
import { motion } from 'motion/react'
import { BrandLogo } from '@/components/layout/BrandLogo'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/cn'

type PreviewTab = 'upload' | 'chat' | 'citations'

const PREVIEW_TABS: { id: PreviewTab; label: string; icon: typeof UploadCloud }[] = [
  { id: 'upload', label: '1. Document Upload', icon: UploadCloud },
  { id: 'chat', label: '2. AI Conversation', icon: MessageSquare },
  { id: 'citations', label: '3. Source Citations', icon: BookOpenCheck },
]

const PIPELINE_STEPS = [
  {
    step: '01',
    title: 'Ingest & Chunk',
    subtitle: 'PDF, DOCX & TXT',
    detail:
      'Documents are normalized and split into semantic 512-token windows with configurable overlap so context never breaks mid-thought.',
    metric: '512 tokens · 64 overlap',
  },
  {
    step: '02',
    title: 'Embed & Index',
    subtitle: 'Dense + Lexical',
    detail:
      'Passages are mapped into high-dimensional vector space alongside BM25 lexical indices for exact terminology recall.',
    metric: '3,072-dim vectors',
  },
  {
    step: '03',
    title: 'Hybrid Retrieval',
    subtitle: 'RRF + Reranking',
    detail:
      'Reciprocal Rank Fusion merges semantic and keyword hits, then a cross-encoder selects the highest-signal Top-K chunks.',
    metric: 'Top-K = 4 · 0.94 score',
  },
  {
    step: '04',
    title: 'Grounded Synthesis',
    subtitle: 'Verifiable Answers',
    detail:
      'Responses are synthesized strictly from retrieved evidence with inline [1] [2] citations linked to the source inspector.',
    metric: '100% traceable',
  },
]

const FEATURES = [
  {
    icon: MessageSquare,
    title: 'Citation-First AI Chat',
    description:
      'Every answer includes inline reference markers and expandable passage cards so teams can verify claims in seconds.',
  },
  {
    icon: FileText,
    title: 'Unified Document Library',
    description:
      'Drag-and-drop PDF, DOCX, and TXT ingestion with live chunking status, full-text preview, and instant filtering.',
  },
  {
    icon: FlaskConical,
    title: 'Interactive RAG Playground',
    description:
      'Tune chunk size, overlap, Top-K, and prompt templates while inspecting similarity scores and execution timelines.',
  },
  {
    icon: Smartphone,
    title: 'First-Class Mobile Experience',
    description:
      'Designed for 360px+ viewports with bottom navigation, sticky composers, and native-feeling citation bottom sheets.',
  },
  {
    icon: Layers,
    title: 'Transparent LangGraph Flow',
    description:
      'Visualize every retrieval stage—from query analysis and vector search to context window packing and synthesis.',
  },
  {
    icon: ShieldCheck,
    title: 'Enterprise-Ready Boundaries',
    description:
      'Clean separation between UI, API proxy, and future vector/LLM services with zero secrets exposed in the browser.',
  },
]

export function LandingPage() {
  const [activePreview, setActivePreview] = useState<PreviewTab>('chat')
  const [activePipeline, setActivePipeline] = useState(2)

  return (
    <div className="min-h-dvh bg-canvas text-ink bg-aura-subtle">
      {/* Top Navigation */}
      <header className="sticky top-0 z-30 border-b border-line/80 bg-canvas/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <BrandLogo to="/" />

          <nav className="hidden items-center gap-7 text-sm font-medium text-ink-muted md:flex">
            <a href="#preview" className="hover:text-ink transition-colors">
              Product
            </a>
            <a href="#pipeline" className="hover:text-ink transition-colors">
              RAG Pipeline
            </a>
            <a href="#features" className="hover:text-ink transition-colors">
              Features
            </a>
            <Link to="/playground" className="hover:text-ink transition-colors">
              Playground
            </Link>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link to="/library" className="hidden sm:inline-flex">
              <Button variant="ghost" size="sm">
                Document Library
              </Button>
            </Link>
            <Link to="/chat">
              <Button size="sm" className="gap-1.5">
                <span>Open Workspace</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="mx-auto max-w-6xl px-4 pt-14 pb-16 sm:px-6 sm:pt-24 sm:pb-24 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto max-w-3xl text-center"
        >
          <Badge variant="demo" className="mb-6 px-3 py-1 text-xs">
            <Sparkles className="h-3.5 w-3.5" />
            <span>RAG Knowledge Assistant · Interactive Preview</span>
          </Badge>

          <h1 className="text-4xl font-semibold tracking-tight text-ink sm:text-6xl sm:leading-[1.06]">
            Your knowledge.{' '}
            <span className="font-serif italic font-normal text-gradient-brand">
              Intelligently connected.
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-ink-muted sm:text-lg">
            ContextAI turns scattered PDFs, specs, and playbooks into a grounded
            conversational workspace—complete with verifiable source citations and an
            interactive RAG diagnostics playground.
          </p>

          <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link to="/chat" className="w-full sm:w-auto">
              <Button size="lg" className="w-full sm:w-auto">
                <span>Get Started</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link to="/playground" className="w-full sm:w-auto">
              <Button variant="outline" size="lg" className="w-full sm:w-auto">
                <FlaskConical className="h-4 w-4 text-accent" />
                <span>Explore RAG Playground</span>
              </Button>
            </Link>
          </div>
        </motion.div>

        {/* Interactive Product Preview */}
        <motion.div
          id="preview"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="mt-14 sm:mt-18"
        >
          <div className="rounded-3xl border border-line bg-surface p-3 shadow-[0_20px_60px_-24px_rgba(79,70,229,0.14)] sm:p-5">
            {/* Preview Switcher */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3.5">
              <div className="flex flex-wrap gap-1.5">
                {PREVIEW_TABS.map((tab) => {
                  const Icon = tab.icon
                  const active = activePreview === tab.id
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActivePreview(tab.id)}
                      className={cn(
                        'inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-medium transition-colors sm:text-sm',
                        active
                          ? 'bg-accent-soft text-accent'
                          : 'text-ink-muted hover:bg-surface-subtle hover:text-ink',
                      )}
                    >
                      <Icon className="h-4 w-4" />
                      <span>{tab.label}</span>
                    </button>
                  )
                })}
              </div>
              <Badge variant="neutral" className="hidden sm:inline-flex">
                Illustrative Workspace Preview
              </Badge>
            </div>

            {/* Preview Content */}
            <div className="mt-4 rounded-2xl border border-line bg-canvas p-4 sm:p-6">
              {activePreview === 'upload' && (
                <div className="grid gap-5 md:grid-cols-2 md:items-center">
                  <div className="rounded-2xl border border-dashed border-indigo-300 bg-accent-soft/40 p-6 text-center">
                    <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-white text-accent shadow-xs">
                      <UploadCloud className="h-5 w-5" />
                    </div>
                    <p className="mt-3 text-sm font-semibold text-ink">
                      Drop PDF, DOCX, or TXT files
                    </p>
                    <p className="mt-1 text-xs text-ink-muted">
                      Automatic semantic chunking & token indexing
                    </p>
                  </div>
                  <div className="space-y-2.5">
                    {[
                      { name: 'RAG_Architecture_Spec_2026.pdf', chunks: '48 chunks', status: 'Indexed' },
                      { name: 'Enterprise_Security_SOC2.pdf', chunks: '36 chunks', status: 'Indexed' },
                      { name: 'Q4_Product_Strategy.docx', chunks: '22 chunks', status: 'Indexed' },
                    ].map((doc) => (
                      <div
                        key={doc.name}
                        className="flex items-center justify-between rounded-xl border border-line bg-surface px-3.5 py-2.5"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <FileText className="h-4 w-4 shrink-0 text-accent" />
                          <div className="min-w-0">
                            <p className="truncate text-xs font-medium text-ink sm:text-sm">
                              {doc.name}
                            </p>
                            <p className="text-[11px] text-ink-subtle">{doc.chunks}</p>
                          </div>
                        </div>
                        <Badge variant="success">{doc.status}</Badge>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activePreview === 'chat' && (
                <div className="grid gap-5 lg:grid-cols-5">
                  <div className="space-y-4 lg:col-span-3">
                    <div className="ml-auto max-w-md rounded-2xl rounded-tr-sm bg-accent px-4 py-3 text-sm text-white">
                      How does ContextAI combine dense vectors and BM25?
                    </div>
                    <div className="rounded-2xl border border-line bg-surface p-4 text-sm leading-relaxed text-ink">
                      <p>
                        ContextAI fuses dense cosine similarity with lexical{' '}
                        <span className="font-semibold">BM25</span> scores using
                        Reciprocal Rank Fusion (
                        <code className="rounded bg-surface-subtle px-1.5 py-0.5 font-mono text-xs">
                          k = 60
                        </code>
                        ) before cross-encoder reranking{' '}
                        <span className="inline-flex h-5 items-center rounded-md bg-accent-soft px-1.5 font-mono text-[11px] font-semibold text-accent">
                          [1]
                        </span>
                        .
                      </p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface-subtle px-2.5 py-1 text-xs text-ink-muted">
                          <FileText className="h-3.5 w-3.5 text-accent" />
                          RAG_Architecture_Spec_2026.pdf · 0.94
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="rounded-2xl border border-line bg-surface p-4 lg:col-span-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase tracking-wider text-ink-subtle">
                        Source Inspector
                      </span>
                      <Badge variant="accent">Score 0.94</Badge>
                    </div>
                    <p className="mt-2.5 text-xs font-medium text-ink">
                      RAG_Architecture_Spec_2026.pdf · Section 3.4
                    </p>
                    <p className="mt-2 rounded-xl bg-surface-subtle p-3 text-xs leading-relaxed text-ink-muted">
                      “Hybrid retrieval combines cosine similarity over dense
                      embeddings with reciprocal rank fusion (RRF, k=60) against
                      lexical BM25 scores before cross-encoder reranking.”
                    </p>
                  </div>
                </div>
              )}

              {activePreview === 'citations' && (
                <div className="grid gap-4 sm:grid-cols-3">
                  {[
                    {
                      idx: '[1]',
                      doc: 'RAG_Architecture_Spec_2026.pdf',
                      section: 'Section 2.1 · Chunking',
                      score: '0.94',
                      quote:
                        'Recursive character splitting at 512 tokens with 64-token overlap preserves entity references.',
                    },
                    {
                      idx: '[2]',
                      doc: 'Enterprise_Security_SOC2.pdf',
                      section: 'Control CC6.1',
                      score: '0.91',
                      quote:
                        'Tenant vector namespaces are strictly partitioned by workspace_id at the index layer.',
                    },
                    {
                      idx: '[3]',
                      doc: 'Q4_Product_Strategy.docx',
                      section: 'Page 4 · KPIs',
                      score: '0.88',
                      quote:
                        'Target < 4.5s time-to-verified-answer with citation precision above 94%.',
                    },
                  ].map((item) => (
                    <div
                      key={item.idx}
                      className="rounded-2xl border border-line bg-surface p-4"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-semibold text-accent">
                          Citation {item.idx}
                        </span>
                        <Badge variant="accent">{item.score}</Badge>
                      </div>
                      <p className="mt-2 truncate text-xs font-semibold text-ink">
                        {item.doc}
                      </p>
                      <p className="text-[11px] text-ink-subtle">{item.section}</p>
                      <p className="mt-2.5 text-xs leading-relaxed text-ink-muted">
                        “{item.quote}”
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </section>

      {/* Visual RAG Pipeline Section */}
      <section id="pipeline" className="border-t border-line bg-surface/60 py-16 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <Badge variant="accent">Visual RAG Pipeline</Badge>
            <h2 className="mt-3 text-2xl font-semibold tracking-tight text-ink sm:text-4xl">
              From raw documents to verifiable answers.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-ink-muted sm:text-base">
              Inspect every step of the retrieval-augmented generation lifecycle. Click a
              stage below to explore how ContextAI preserves accuracy and provenance.
            </p>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {PIPELINE_STEPS.map((item, idx) => {
              const active = activePipeline === idx
              return (
                <motion.button
                  key={item.step}
                  type="button"
                  onClick={() => setActivePipeline(idx)}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.35, delay: idx * 0.05 }}
                  className={cn(
                    'flex flex-col justify-between rounded-2xl border p-5 text-left transition-all',
                    active
                      ? 'border-accent bg-aura-card shadow-sm'
                      : 'border-line bg-surface hover:border-line-strong',
                  )}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-semibold text-accent">
                        {item.step}
                      </span>
                      {active && <CheckCircle2 className="h-4 w-4 text-accent" />}
                    </div>
                    <h3 className="mt-3 text-base font-semibold text-ink">
                      {item.title}
                    </h3>
                    <p className="text-xs font-medium text-ink-subtle">
                      {item.subtitle}
                    </p>
                    <p className="mt-3 text-xs leading-relaxed text-ink-muted">
                      {item.detail}
                    </p>
                  </div>
                  <div className="mt-4 border-t border-line pt-3 font-mono text-[11px] text-ink-subtle">
                    {item.metric}
                  </div>
                </motion.button>
              )
            })}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <div className="max-w-2xl">
          <Badge variant="neutral">Capabilities</Badge>
          <h2 className="mt-3 text-2xl font-semibold tracking-tight text-ink sm:text-4xl">
            Designed for clarity, speed, and trust.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-ink-muted sm:text-base">
            Built with a calm editorial aesthetic on desktop and a fast, thumb-friendly
            experience on mobile.
          </p>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feat, idx) => {
            const Icon = feat.icon
            return (
              <motion.div
                key={feat.title}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35, delay: idx * 0.04 }}
                className="rounded-2xl border border-line bg-surface p-6"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft text-accent">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-semibold text-ink">
                  {feat.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                  {feat.description}
                </p>
              </motion.div>
            )
          })}
        </div>
      </section>

      {/* Final CTA */}
      <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-indigo-200/70 bg-aura-card px-6 py-12 text-center sm:px-12 sm:py-16">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-surface text-accent shadow-xs">
            <Cpu className="h-5 w-5" />
          </div>
          <h2 className="mt-5 text-2xl font-semibold tracking-tight text-ink sm:text-4xl">
            Ready to explore your connected knowledge?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-ink-muted sm:text-base">
            Jump into the AI Chat workspace, upload sample documents in the Library, or
            experiment with chunking and Top-K retrieval in the RAG Playground.
          </p>
          <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link to="/chat" className="w-full sm:w-auto">
              <Button size="lg" className="w-full sm:w-auto">
                <span>Launch Chat Workspace</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link to="/library" className="w-full sm:w-auto">
              <Button variant="outline" size="lg" className="w-full sm:w-auto">
                <FileSearch className="h-4 w-4" />
                <span>Browse Document Library</span>
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-line bg-surface/80 py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div>
            <BrandLogo to="/" />
            <p className="mt-2 text-xs text-ink-subtle">
              AI-Powered RAG Knowledge Assistant · Interactive Frontend Architecture
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-ink-muted">
            <Link to="/chat" className="hover:text-ink">
              Chat
            </Link>
            <Link to="/library" className="hover:text-ink">
              Documents
            </Link>
            <Link to="/playground" className="hover:text-ink">
              RAG Playground
            </Link>
            <Link to="/settings" className="hover:text-ink">
              Settings
            </Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
