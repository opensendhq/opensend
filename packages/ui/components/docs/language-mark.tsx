import type { LanguageMarkProps } from '#ui/types/interfaces/docs'
import { LanguageTile } from '#ui/components/docs/language-tile'
import { BRAND_MARK_CLASS, TILES } from '#ui/constants/docs'
import { BrandMark } from '#ui/components/docs/brand-mark'
import { BRANDS } from '#ui/constants/brands'
import { lazyPart } from '#ui/lib/lazy-chunk'
import { cn } from '#ui/lib/utils'
import { Suspense } from 'react'

const LanguageMarkLate = lazyPart(() =>
  import('#ui/components/docs/language-mark-late').then((module) => ({
    default: module.LanguageMarkLate,
  })),
)

export function LanguageMark({ language, brands, className, mono = false }: LanguageMarkProps) {
  const name = language.toLowerCase()
  const brand = brands?.[name] ?? BRANDS[name]

  if (brand) return <BrandMark brand={brand} mono={mono} className={className} />
  if (TILES[name]) return <LanguageTile language={language} className={className} />

  return (
    <Suspense
      fallback={<span aria-hidden className={cn('inline-block', BRAND_MARK_CLASS, className)} />}
    >
      <LanguageMarkLate language={language} mono={mono} className={className} />
    </Suspense>
  )
}
