import { Link } from 'react-router-dom'
import { cn } from '@/lib/cn'

interface BrandLogoProps {
  compact?: boolean
  to?: string
  className?: string
}

export function BrandLogo({ compact = false, to = '/', className }: BrandLogoProps) {
  return (
    <Link
      to={to}
      className={cn(
        'inline-flex items-center gap-2.5 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
        className,
      )}
    >
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-accent to-lavender shadow-xs">
        <svg viewBox="0 0 24 24" className="h-4.5 w-4.5 text-white" fill="none">
          <circle cx="8" cy="9" r="2.2" fill="currentColor" />
          <circle cx="16.5" cy="8" r="1.8" fill="currentColor" opacity="0.85" />
          <circle cx="13" cy="16.5" r="2.3" fill="currentColor" />
          <path
            d="M9.8 9.4L14.7 8.3M9.1 10.9L11.8 14.6M15.8 9.6L14 14.5"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      </span>
      {!compact && (
        <span className="flex items-baseline gap-1.5">
          <span className="text-[15px] font-semibold tracking-tight text-ink">
            ContextAI
          </span>
        </span>
      )}
    </Link>
  )
}
