import { DocsArticle } from '@/components/docs/docs-article'
import { DocsText } from '@/components/docs/docs-text'
import { DOCS_PARAGRAPH_CLASS } from '@/constants/docs'
import { SITE_STATE_NOT_FOUND } from '@/constants/site-state'
import { m } from '@repo/messages/paraglide/messages'
import { PixelGlyphs } from '@repo/ui/components/pixel-glyphs'
import { DOT_GROUND_CLASS, FEATURE_TONES } from '@repo/ui/constants/tones'
import { cn } from '@repo/ui/lib/utils'

export function DocsMissing() {
  return (
    <DocsArticle
      title={m['docs.missing.title']()}
      lede={m['docs.missing.lede']()}
      anchors={[]}
      markdown={() => m['docs.missing.lede']()}
    >
      <div
        data-tone={FEATURE_TONES.BLUE}
        className={cn(
          DOT_GROUND_CLASS,
          'bg-card rounded-surface grid place-items-center border px-6 py-12',
        )}
      >
        <PixelGlyphs
          text={SITE_STATE_NOT_FOUND}
          label={SITE_STATE_NOT_FOUND}
          live
          className="text-tone h-24 sm:h-28"
        />
      </div>
      <p className={DOCS_PARAGRAPH_CLASS}>
        <DocsText text={m['docs.missing.body']()} />
      </p>
    </DocsArticle>
  )
}
