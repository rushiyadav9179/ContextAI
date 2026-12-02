import { useMemo, useRef, useState, type ChangeEvent, type DragEvent } from 'react'
import {
  CheckCircle2,
  Eye,
  FileText,
  LayoutGrid,
  List,
  Loader2,
  Search,
  Sparkles,
  Trash2,
  UploadCloud,
} from 'lucide-react'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Dialog } from '@/components/ui/Dialog'
import { Sheet } from '@/components/ui/Sheet'
import { useAppState } from '@/context/useAppState'
import { cn } from '@/lib/cn'
import type { DocumentFileType, DocumentItem, DocumentStatus } from '@/types'

const TYPE_FILTERS: ('ALL' | DocumentFileType)[] = ['ALL', 'PDF', 'DOCX', 'TXT']

function statusBadge(status: DocumentStatus) {
  switch (status) {
    case 'indexed':
      return (
        <Badge variant="success">
          <CheckCircle2 className="h-3 w-3" />
          Indexed
        </Badge>
      )
    case 'uploading':
    case 'chunking':
    case 'indexing':
      return (
        <Badge variant="warning">
          <Loader2 className="h-3 w-3 animate-spin" />
          {status.charAt(0).toUpperCase() + status.slice(1)}
        </Badge>
      )
    default:
      return <Badge variant="danger">Error</Badge>
  }
}

export function LibraryPage() {
  const { documents, setDocuments } = useAppState()
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState<'ALL' | DocumentFileType>('ALL')
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [isDragging, setIsDragging] = useState(false)
  const [previewDoc, setPreviewDoc] = useState<DocumentItem | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<DocumentItem | null>(null)

  const fileInputRef = useRef<HTMLInputElement>(null)

  const filteredDocs = useMemo(() => {
    const q = search.trim().toLowerCase()
    return documents.filter((doc) => {
      const matchesType = typeFilter === 'ALL' || doc.fileType === typeFilter
      const matchesQuery =
        !q ||
        doc.name.toLowerCase().includes(q) ||
        doc.summary.toLowerCase().includes(q) ||
        doc.tags.some((t) => t.toLowerCase().includes(q))
      return matchesType && matchesQuery
    })
  }, [documents, search, typeFilter])

  const ingestFiles = (files: FileList | null) => {
    if (!files?.length) return

    const validFiles = Array.from(files).filter((file) => {
      const ext = file.name.split('.').pop()?.toLowerCase()
      return ext === 'pdf' || ext === 'txt' || ext === 'docx'
    })

    if (validFiles.length === 0) {
      toast.error('Please select PDF, TXT, or DOCX files.')
      return
    }

    validFiles.forEach((file, idx) => {
      const ext = (file.name.split('.').pop()?.toUpperCase() ?? 'TXT') as DocumentFileType
      const id = `doc-${Date.now()}-${idx}`
      const kb = Math.max(1, Math.round(file.size / 1024))
      const sizeLabel = kb > 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`
      const estimatedChunks = Math.max(4, Math.min(64, Math.round(kb / 45) + 4))

      const newDoc: DocumentItem = {
        id,
        name: file.name,
        fileType: ext,
        sizeLabel,
        sizeBytes: file.size,
        chunkCount: estimatedChunks,
        tokenCount: estimatedChunks * 480,
        status: 'uploading',
        uploadedAt: 'Just now',
        summary:
          'Client-side simulated ingestion preview. In production, this document is parsed, chunked, and embedded into your vector namespace.',
        tags: ['Uploaded', 'Demo Simulation'],
        excerpts: [
          `Simulated extracted excerpt #1 for ${file.name}. Ready for inspection once indexing completes.`,
          `Simulated extracted excerpt #2 demonstrating ${estimatedChunks} semantic chunks.`,
        ],
        isDemo: true,
      }

      setDocuments((prev) => [newDoc, ...prev])
      toast.info(`Ingesting ${file.name} (demo simulation)…`)

      window.setTimeout(() => {
        setDocuments((prev) =>
          prev.map((d) => (d.id === id ? { ...d, status: 'chunking' } : d)),
        )
      }, 650)

      window.setTimeout(() => {
        setDocuments((prev) =>
          prev.map((d) => (d.id === id ? { ...d, status: 'indexing' } : d)),
        )
      }, 1300)

      window.setTimeout(() => {
        setDocuments((prev) =>
          prev.map((d) => (d.id === id ? { ...d, status: 'indexed' } : d)),
        )
        toast.success(`${file.name} indexed (demo)`)
      }, 2000)
    })
  }

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragging(false)
    ingestFiles(e.dataTransfer.files)
  }

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    ingestFiles(e.target.files)
    e.target.value = ''
  }

  const confirmDelete = () => {
    if (!deleteTarget) return
    setDocuments((prev) => prev.filter((d) => d.id !== deleteTarget.id))
    if (previewDoc?.id === deleteTarget.id) setPreviewDoc(null)
    toast.success(`Removed ${deleteTarget.name}`)
    setDeleteTarget(null)
  }

  const previewBody = previewDoc && (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="accent">{previewDoc.fileType}</Badge>
        {statusBadge(previewDoc.status)}
        <Badge variant="demo">Demo Data</Badge>
      </div>

      <div className="grid grid-cols-3 gap-2 rounded-2xl border border-line bg-canvas p-3 text-center">
        <div>
          <p className="text-[11px] text-ink-subtle">Size</p>
          <p className="mt-0.5 font-mono text-xs font-semibold text-ink">
            {previewDoc.sizeLabel}
          </p>
        </div>
        <div>
          <p className="text-[11px] text-ink-subtle">Chunks</p>
          <p className="mt-0.5 font-mono text-xs font-semibold text-ink">
            {previewDoc.chunkCount}
          </p>
        </div>
        <div>
          <p className="text-[11px] text-ink-subtle">Tokens</p>
          <p className="mt-0.5 font-mono text-xs font-semibold text-ink">
            {previewDoc.tokenCount.toLocaleString()}
          </p>
        </div>
      </div>

      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-ink-subtle">
          Summary
        </p>
        <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
          {previewDoc.summary}
        </p>
      </div>

      <div className="space-y-2.5">
        <p className="text-xs font-semibold uppercase tracking-wider text-ink-subtle">
          Sample Indexed Chunks
        </p>
        {previewDoc.excerpts.map((excerpt, i) => (
          <div
            key={i}
            className="rounded-xl border border-line bg-surface-subtle/60 p-3 text-xs leading-relaxed text-ink"
          >
            <span className="mb-1 block font-mono text-[11px] font-semibold text-accent">
              Chunk #{i + 1}
            </span>
            {excerpt}
          </div>
        ))}
      </div>
    </div>
  )

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="flex items-center gap-2">
            <Badge variant="demo">
              <Sparkles className="h-3 w-3" />
              Demo Knowledge Base
            </Badge>
          </div>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
            Document Library
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Upload PDF, TXT, or DOCX files to simulate chunking and vector indexing.
          </p>
        </div>

        <Button onClick={() => fileInputRef.current?.click()} className="w-full sm:w-auto">
          <UploadCloud className="h-4 w-4" />
          <span>Upload Documents</span>
        </Button>
      </div>

      {/* Drag & Drop Zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault()
          setIsDragging(true)
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={cn(
          'rounded-2xl border-2 border-dashed p-6 text-center transition-colors sm:p-8',
          isDragging
            ? 'border-accent bg-accent-soft/50'
            : 'border-line-strong bg-surface hover:border-accent/50',
        )}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.txt,.docx"
          multiple
          onChange={handleFileChange}
          className="hidden"
        />
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-accent-soft text-accent">
          <UploadCloud className="h-5 w-5" />
        </div>
        <p className="mt-3 text-sm font-semibold text-ink">
          Drag & drop files here, or{' '}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="text-accent underline underline-offset-2 hover:text-accent-hover"
          >
            browse your device
          </button>
        </p>
        <p className="mt-1 text-xs text-ink-subtle">
          Supports PDF, DOCX, and TXT · Client-side demo simulation (no files leave your
          browser)
        </p>
      </div>

      {/* Search, Filter & View Controls */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-subtle" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search documents or tags…"
            className="h-10 w-full rounded-xl border border-line bg-surface pr-3 pl-9 text-sm text-ink placeholder:text-ink-subtle focus:border-accent focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1 rounded-xl border border-line bg-surface p-1">
            {TYPE_FILTERS.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTypeFilter(t)}
                className={cn(
                  'rounded-lg px-2.5 py-1 text-xs font-medium transition-colors',
                  typeFilter === t
                    ? 'bg-accent-soft text-accent'
                    : 'text-ink-muted hover:text-ink',
                )}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="hidden items-center gap-1 rounded-xl border border-line bg-surface p-1 sm:flex">
            <button
              type="button"
              aria-label="Grid view"
              onClick={() => setViewMode('grid')}
              className={cn(
                'rounded-lg p-1.5',
                viewMode === 'grid' ? 'bg-surface-subtle text-ink' : 'text-ink-subtle',
              )}
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="List view"
              onClick={() => setViewMode('list')}
              className={cn(
                'rounded-lg p-1.5',
                viewMode === 'list' ? 'bg-surface-subtle text-ink' : 'text-ink-subtle',
              )}
            >
              <List className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Document Grid / List */}
      {filteredDocs.length === 0 ? (
        <Card className="p-10 text-center">
          <p className="text-sm font-medium text-ink">No matching documents</p>
          <p className="mt-1 text-xs text-ink-subtle">
            Try clearing your search query or uploading a new PDF, DOCX, or TXT file.
          </p>
        </Card>
      ) : viewMode === 'grid' ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredDocs.map((doc) => (
            <Card key={doc.id} className="flex flex-col justify-between p-5">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
                    <FileText className="h-4.5 w-4.5" />
                  </div>
                  {statusBadge(doc.status)}
                </div>

                <h3 className="mt-3.5 truncate text-sm font-semibold text-ink">
                  {doc.name}
                </h3>
                <p className="mt-1 text-xs text-ink-subtle">
                  {doc.fileType} · {doc.sizeLabel} · {doc.chunkCount} chunks
                </p>

                <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-ink-muted">
                  {doc.summary}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-line pt-3">
                <span className="text-[11px] text-ink-subtle">{doc.uploadedAt}</span>
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setPreviewDoc(doc)}
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>Preview</span>
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Delete ${doc.name}`}
                    onClick={() => setDeleteTarget(doc)}
                    className="h-8 w-8 text-ink-subtle hover:text-rose-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="divide-y divide-line overflow-hidden">
          {filteredDocs.map((doc) => (
            <div
              key={doc.id}
              className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
                  <FileText className="h-4.5 w-4.5" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-ink">{doc.name}</p>
                  <p className="text-xs text-ink-subtle">
                    {doc.fileType} · {doc.sizeLabel} · {doc.chunkCount} chunks ·{' '}
                    {doc.uploadedAt}
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between gap-2 sm:justify-end">
                {statusBadge(doc.status)}
                <div className="flex items-center gap-1">
                  <Button variant="ghost" size="sm" onClick={() => setPreviewDoc(doc)}>
                    <Eye className="h-3.5 w-3.5" />
                    <span>Preview</span>
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Delete ${doc.name}`}
                    onClick={() => setDeleteTarget(doc)}
                    className="h-8 w-8 text-ink-subtle hover:text-rose-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </Card>
      )}

      {/* Desktop Preview Dialog */}
      <div className="hidden md:block">
        <Dialog
          open={Boolean(previewDoc)}
          onClose={() => setPreviewDoc(null)}
          title={previewDoc?.name}
          description="Document metadata & extracted chunks"
        >
          {previewBody}
        </Dialog>
      </div>

      {/* Mobile Preview Bottom Sheet */}
      <div className="md:hidden">
        <Sheet
          open={Boolean(previewDoc)}
          onClose={() => setPreviewDoc(null)}
          side="bottom"
          title={previewDoc?.name}
          subtitle="Document metadata & extracted chunks"
        >
          {previewBody}
        </Sheet>
      </div>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete document?"
        description={`Remove "${deleteTarget?.name ?? ''}" from the demo library? This only affects local demo state.`}
      >
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="outline" onClick={() => setDeleteTarget(null)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={confirmDelete}>
            Delete Document
          </Button>
        </div>
      </Dialog>
    </div>
  )
}
