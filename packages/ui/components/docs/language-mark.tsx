import { cn } from '#ui/lib/utils'
import { TILES, BRANDS } from '#ui/constants/docs'
import type { LanguageMarkProps } from '#ui/types/interfaces/docs'

export function LanguageMark({ language, className }: LanguageMarkProps) {
  const key = language.toLowerCase()
  const logo = BRANDS[key]

  if (logo) {
    return (
      <svg
        viewBox="0 0 24 24"
        role="img"
        aria-hidden
        style={{ color: logo.hex }}
        className={cn(
          'size-[14px] shrink-0 fill-current',
          logo.dim ? 'dark:text-current!' : null,
          className,
        )}
      >
        <path d={logo.path} />
      </svg>
    )
  }

  const tile = TILES[key] ?? {
    short: language.slice(0, 2).toUpperCase(),
    className: 'bg-muted-foreground/20 text-foreground/70',
  }

  return (
    <span
      aria-hidden
      className={cn(
        'inline-flex size-[15px] shrink-0 items-center justify-center rounded-[3px] font-mono text-[8.5px] font-bold leading-none tracking-tight',
        tile.className,
        className,
      )}
    >
      {tile.short}
    </span>
  )
}
