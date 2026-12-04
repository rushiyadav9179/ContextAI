import { useEffect, useRef, useState } from 'react'

import {
  Upload,
  FileText,
  Eye,
  Trash2,
  LoaderCircle,
  RefreshCw,
} from 'lucide-react'

import { toast } from 'sonner'
import { Sheet } from '@/components/ui/Sheet'

import {
  listDocuments,
  uploadDocument,
  previewDocument,
  deleteDocument,
  type ApiDocument,
  type ApiChunk,
} from '@/services/documentService'

export function LibraryPage() {

  const [documents, setDocuments] =
    useState<ApiDocument[]>([])

  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [previewLoading, setPreviewLoading] = useState(false)

  const [loadError, setLoadError] =
    useState<string | null>(null)

  const [deletingId, setDeletingId] =
    useState<string | null>(null)

  const [selectedDocument, setSelectedDocument] =
    useState<ApiDocument | null>(null)

  const [chunks, setChunks] =
    useState<ApiChunk[]>([])

  const fileInputRef = useRef<HTMLInputElement>(null)

  // Load document library
  async function loadDocuments() {

    setLoading(true)
    setLoadError(null)

    try {

      const result = await listDocuments()

      setDocuments(result)

    } catch (error) {

      const message = error instanceof Error
        ? error.message
        : 'Unable to load documents'

      setLoadError(message)

    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
  let cancelled = false

  listDocuments()
    .then(result => {
      if (!cancelled) {
        setDocuments(result)
      }
    })
    .catch(error => {
      if (!cancelled) {
        setLoadError(
          error instanceof Error
            ? error.message
            : 'Unable to load documents'
        )
      }
    })
    .finally(() => {
      if (!cancelled) {
        setLoading(false)
      }
    })

  return () => {
    cancelled = true
  }
}, [])

  // Upload a real document
  async function handleUpload(file: File) {

    if (uploading) return

    const extension =
      file.name.split('.').pop()?.toLowerCase()

    if (extension !== 'pdf' && extension !== 'txt') {
      toast.error('Only PDF and TXT files are supported')
      return
    }

    if (file.size > 10 * 1024 * 1024) {
      toast.error('Maximum file size is 10 MB')
      return
    }

    if (file.size === 0) {
      toast.error('This file is empty')
      return
    }

    setUploading(true)

    try {

      await uploadDocument(file)

      toast.success('Document uploaded and indexed')

      await loadDocuments()

    } catch (error) {

      toast.error(
        error instanceof Error
          ? error.message
          : 'Upload failed'
      )

    } finally {

      setUploading(false)

      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  // Preview stored chunks
  async function handlePreview(document: ApiDocument) {

    setSelectedDocument(document)
    setChunks([])
    setPreviewLoading(true)

    try {

      const result = await previewDocument(document.id)

      setChunks(result.chunks)

    } catch (error) {

      toast.error(
        error instanceof Error
          ? error.message
          : 'Unable to preview document'
      )

      setSelectedDocument(null)

    } finally {
      setPreviewLoading(false)
    }
  }

  // Delete document and embeddings
  async function handleDelete(document: ApiDocument) {

    if (deletingId) return

    const confirmed = window.confirm(
      `Delete "${document.name}" and its indexed content?`
    )

    if (!confirmed) return

    setDeletingId(document.id)

    try {

      await deleteDocument(document.id)

      setDocuments(previous =>
        previous.filter(item => item.id !== document.id)
      )

      toast.success('Document deleted')

    } catch (error) {

      toast.error(
        error instanceof Error
          ? error.message
          : 'Unable to delete document'
      )

    } finally {
      setDeletingId(null)
    }
  }

  function formatSize(bytes: number) {

    if (bytes >= 1024 * 1024) {
      return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
    }

    return `${(bytes / 1024).toFixed(1)} KB`
  }

  return (

    <section className="mx-auto max-w-5xl px-4 py-8 sm:px-8 sm:py-12">

      {/* Page heading */}

      <header className="mb-8">

        <h1 className="font-serif text-4xl tracking-tight sm:text-5xl">
          Your documents
        </h1>

        <p className="mt-3 text-sm text-ink-muted sm:text-base">
          Manage the knowledge behind your answers.
        </p>

      </header>

      {/* Hidden file picker */}

      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.txt"
        className="hidden"
        onChange={event => {

          const file = event.target.files?.[0]

          if (file) {
            void handleUpload(file)
          }

          event.target.value = ''
        }}
      />

      {/* Upload area */}

      <button
        type="button"
        disabled={uploading}
        onClick={() => fileInputRef.current?.click()}

        onDragOver={event => event.preventDefault()}

        onDrop={event => {

          event.preventDefault()

          const file = event.dataTransfer.files[0]

          if (file && !uploading) {
            void handleUpload(file)
          }
        }}

        className="flex w-full flex-col items-center rounded-2xl border-2 border-dashed border-line-strong bg-surface px-5 py-10 text-center transition-colors hover:border-accent hover:bg-accent-soft/20 disabled:opacity-60"
      >

        <div className="mb-4 rounded-2xl bg-accent-soft p-4 text-accent">

          {uploading
            ? <LoaderCircle className="animate-spin" size={25} />
            : <Upload size={25} />
          }

        </div>

        <p className="text-sm font-semibold sm:text-base">

          {uploading
            ? 'Uploading and indexing your document...'
            : 'Click to upload or drop a file here'
          }

        </p>

        <p className="mt-2 text-xs text-ink-subtle">
          PDF or TXT · Maximum 10 MB · Up to 100 chunks
        </p>

      </button>

      <p className="mt-3 text-xs leading-relaxed text-ink-subtle">
        Document content is processed using Google Gemini
        embeddings and stored in the knowledge base.
      </p>

      {/* Document list heading */}

      <div className="mb-4 mt-10 flex items-center justify-between">

        <div>

          <h2 className="text-lg font-semibold">
            Knowledge base
          </h2>

          <p className="mt-1 text-xs text-ink-subtle">
            {documents.length} documents
          </p>

        </div>

        <button
          type="button"
          disabled={loading || uploading}
          onClick={() => void loadDocuments()}
          aria-label="Refresh documents"
          className="rounded-lg p-2 text-ink-muted hover:bg-surface-subtle"
        >
          <RefreshCw
            size={18}
            className={loading ? 'animate-spin' : ''}
          />
        </button>

      </div>

      {/* Loading state */}

      {loading ? (

        <div className="flex items-center justify-center gap-2 py-12 text-sm text-ink-muted">

          <LoaderCircle size={18} className="animate-spin" />

          Loading documents...

        </div>

      ) : loadError ? (

        <div className="rounded-xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-700">

          <p>{loadError}</p>

          <button
            onClick={() => void loadDocuments()}
            className="mt-3 underline"
          >
            Try again
          </button>

        </div>

      ) : documents.length === 0 ? (

        <div className="rounded-2xl border border-line py-14 text-center">

          <FileText
            size={30}
            className="mx-auto mb-3 text-ink-subtle"
          />

          <p className="font-medium">
            No documents yet
          </p>

          <p className="mt-2 text-sm text-ink-subtle">
            Upload a document to start asking questions.
          </p>

        </div>

      ) : (

        <div className="space-y-3">

          {documents.map(document => (

            <article
              key={document.id}
              className="flex flex-wrap items-center gap-3 rounded-xl border border-line bg-surface p-4 sm:flex-nowrap"
            >

              <div className="shrink-0 rounded-xl bg-accent-soft p-3 text-accent">

                <FileText size={22} />

              </div>

              <div className="min-w-0 flex-1">

                <h3 className="break-all text-sm font-semibold">

                  {document.name}

                </h3>

                <p className="mt-1 text-xs text-ink-subtle">

                  {document.file_type === 'application/pdf'
                    ? 'PDF'
                    : 'TXT'
                  }

                  {' · '}

                  {formatSize(document.size_bytes)}

                </p>

              </div>

              <span className="flex items-center gap-1.5 text-xs text-emerald-700">

                <span className="h-2 w-2 rounded-full bg-emerald-500" />

                Ready

              </span>

              <button
                type="button"
                disabled={previewLoading || !!deletingId}
                onClick={() => void handlePreview(document)}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs text-ink-muted hover:bg-surface-subtle"
              >

                <Eye size={16} />

                Preview

              </button>

              <button
                type="button"
                aria-label={`Delete ${document.name}`}
                disabled={!!deletingId || previewLoading}
                onClick={() => void handleDelete(document)}
                className="rounded-lg p-2 text-ink-subtle hover:bg-rose-50 hover:text-rose-600 disabled:opacity-40"
              >

                {deletingId === document.id
                  ? <LoaderCircle size={17} className="animate-spin" />
                  : <Trash2 size={17} />
                }

              </button>

            </article>

          ))}

        </div>

      )}

      {/* Document preview — on demand */}

      <Sheet
        open={selectedDocument !== null}
        onClose={() => setSelectedDocument(null)}
        side="bottom"
        title={selectedDocument?.name ?? 'Document preview'}
        subtitle="Extracted document content"
      >

        <div className="mx-auto max-w-3xl space-y-5">

          {previewLoading ? (

            <div className="py-8 text-center text-sm text-ink-muted">

              Loading document content...

            </div>

          ) : (

            <>

              {chunks.map(chunk => (

                <div
                  key={chunk.id}
                  className="rounded-xl border border-line bg-surface p-4"
                >

                  <p className="mb-3 text-xs font-medium text-accent">

                    Passage {chunk.chunk_index + 1}

                  </p>

                  <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">

                    {chunk.content}

                  </p>

                </div>

              ))}

              <details className="rounded-xl border border-line p-4 text-sm">

                <summary className="cursor-pointer text-ink-muted">

                  Technical details

                </summary>

                <div className="mt-4 space-y-2 text-xs text-ink-muted">

                  <p>
                    Stored chunks: {selectedDocument?.chunk_count}
                  </p>

                  <p>
                    Characters: {selectedDocument?.character_count}
                  </p>

                  <p>
                    Uploaded: {selectedDocument
                      ? new Date(selectedDocument.created_at)
                          .toLocaleString()
                      : ''}
                  </p>

                  <p className="break-all">
                    Document ID: {selectedDocument?.id}
                  </p>

                </div>

              </details>

            </>

          )}

        </div>

      </Sheet>

    </section>
  )
}