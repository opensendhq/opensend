import { BrandMark } from '#ui/components/docs/brand-mark'
import { LanguageTile } from '#ui/components/docs/language-tile'
import { BRANDS_ALL } from '#ui/constants/brands-all'
import type { LanguageMarkProps } from '#ui/types/interfaces/docs'

export function LanguageMarkLate({ language, className, mono }: LanguageMarkProps) {
  const brand = BRANDS_ALL[language.toLowerCase()]

  return brand ? (
    <BrandMark brand={brand} mono={mono} className={className} />
  ) : (
    <LanguageTile language={language} className={className} />
  )
}
