import { cn } from '@/lib/cn'

interface SliderProps {
  id?: string
  label: string
  value: number
  min: number
  max: number
  step?: number
  unit?: string
  onChange: (value: number) => void
  className?: string
  helper?: string
}

export function Slider({
  id,
  label,
  value,
  min,
  max,
  step = 1,
  unit = '',
  onChange,
  className,
  helper,
}: SliderProps) {
  return (
    <div className={cn('space-y-2', className)}>
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-sm font-medium text-ink">
          {label}
        </label>
        <span className="rounded-md bg-surface-subtle px-2 py-0.5 font-mono text-xs font-medium text-accent">
          {value}
          {unit ? ` ${unit}` : ''}
        </span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-surface-muted accent-accent"
      />
      <div className="flex items-center justify-between text-[11px] text-ink-subtle">
        <span>
          {min}
          {unit ? ` ${unit}` : ''}
        </span>
        {helper && <span className="truncate px-2 text-center">{helper}</span>}
        <span>
          {max}
          {unit ? ` ${unit}` : ''}
        </span>
      </div>
    </div>
  )
}
