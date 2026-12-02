import type { HTMLAttributes } from 'react'
import { cn } from '@/lib/cn'

type BadgeVariant = 'neutral' | 'accent' | 'success' | 'warning' | 'danger' | 'demo'

const badgeVariants: Record<BadgeVariant, string> = {
  neutral: 'bg-surface-subtle text-ink-muted border-line',
  accent: 'bg-accent-soft text-accent border-indigo-200/80',
  success: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
  warning: 'bg-amber-50 text-amber-700 border-amber-200/80',
  danger: 'bg-rose-50 text-rose-700 border-rose-200/80',
  demo: 'bg-lavender-soft text-violet-700 border-violet-200/80',
}

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant
}

export function Badge({ className, variant = 'neutral', ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium tracking-tight',
        badgeVariants[variant],
        className,
      )}
      {...props}
    />
  )
}
