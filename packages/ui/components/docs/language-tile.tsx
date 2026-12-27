import { LANGUAGE_TILE_DEFAULT_CLASS, TILES } from '#ui/constants/docs'
import { cn } from '#ui/lib/utils'
import type { LanguageMarkProps } from '#ui/types/interfaces/docs'

export function LanguageTile({ language, className }: LanguageMarkProps) {
  const tile = TILES[language.toLowerCase()] ?? {
    short: language.slice(0, 2).toUpperCase(),
    className: LANGUAGE_TILE_DEFAULT_CLASS,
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
