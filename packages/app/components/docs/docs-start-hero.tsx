import { DOCS_LEDE_CLASS, DOCS_TITLE_CLASS } from '@/constants/docs'
import type { DocsStartHeroProps } from '@/types/interfaces/docs-start'
import { BookOpenText } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { PixelField } from '@repo/ui/components/pixel-field'
import { ToneTag } from '@repo/ui/components/tone-tag'
import { PIXEL_EDGE_CELL, PIXEL_PATTERNS } from '@repo/ui/constants/pixel'
import { FEATURE_TONES, TONE_TAG_SIZES } from '@repo/ui/constants/tones'
import { cn } from '@repo/ui/lib/utils'

export function DocsStartHero({ title, lede, children }: DocsStartHeroProps) {
  return (
    <div
      data-tone={FEATURE_TONES.BLUE}
      className="bg-card rounded-surface mt-4 overflow-hidden border"
    >
      <div className="relative isolate overflow-hidden px-6 py-8 sm:px-8 sm:py-10">
        <div aria-hidden className="text-tone absolute inset-y-0 right-0 -z-10 w-3/5 max-sm:opacity-40">
          <PixelField pattern={PIXEL_PATTERNS.HERO} cell={PIXEL_EDGE_CELL} alive />
        </div>
        <ToneTag icon={BookOpenText} size={TONE_TAG_SIZES.SM}>
          {m['docs.start.tag']()}
        </ToneTag>
        <h1 className={cn(DOCS_TITLE_CLASS, 'mt-5')}>{title}</h1>
        <p className={cn(DOCS_LEDE_CLASS, 'max-w-[26rem]')}>{lede}</p>
      </div>
      {children}
    </div>
  )
}
