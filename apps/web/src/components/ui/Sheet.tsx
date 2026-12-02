import { useEffect, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { cn } from '@/lib/cn'

interface SheetProps {
  open: boolean
  onClose: () => void
  title?: string
  subtitle?: string
  side?: 'bottom' | 'left' | 'right'
  children: ReactNode
  className?: string
}

export function Sheet({
  open,
  onClose,
  title,
  subtitle,
  side = 'bottom',
  children,
  className,
}: SheetProps) {
  useEffect(() => {
    if (!open) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [open, onClose])

  const initial =
    side === 'bottom'
      ? { y: '100%' }
      : side === 'left'
        ? { x: '-100%' }
        : { x: '100%' }

  const positionClass =
    side === 'bottom'
      ? 'inset-x-0 bottom-0 max-h-[88dvh] rounded-t-3xl border-t pb-safe'
      : side === 'left'
        ? 'inset-y-0 left-0 w-[86vw] max-w-sm border-r'
        : 'inset-y-0 right-0 w-[90vw] max-w-md border-l'

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50"
          role="dialog"
          aria-modal="true"
          aria-label={title}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="fixed inset-0 bg-ink/35 backdrop-blur-[2px]"
          />
          <motion.div
            initial={initial}
            animate={{ x: 0, y: 0 }}
            exit={initial}
            transition={{ type: 'spring', damping: 30, stiffness: 320 }}
            className={cn(
              'fixed z-10 flex flex-col border-line bg-surface shadow-2xl',
              positionClass,
              className,
            )}
          >
            {side === 'bottom' && (
              <div className="flex justify-center pt-2.5 pb-1">
                <span className="h-1 w-10 rounded-full bg-line-strong" />
              </div>
            )}
            <div className="flex items-start justify-between gap-3 border-b border-line px-5 py-3.5">
              <div className="min-w-0">
                {title && (
                  <h2 className="truncate text-base font-semibold text-ink">
                    {title}
                  </h2>
                )}
                {subtitle && (
                  <p className="mt-0.5 truncate text-xs text-ink-subtle">
                    {subtitle}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close panel"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-ink-muted hover:bg-surface-subtle hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
