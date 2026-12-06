import {
  SITE_CHANGELOG_MARK_CLASS,
  SITE_CHANGELOG_OFF_MARK_CLASS,
  SITE_CHANGELOG_ON_MARK_CLASS,
  SITE_CHANGELOG_PLATE_CLASS,
  SITE_CHANGELOG_PLATE_FIELD_CLASS,
  SITE_CHANGELOG_PLATE_FOOT_CLASS,
  SITE_CHANGELOG_PLATE_GLYPHS_CLASS,
} from '@/constants/site-changelog'
import { siteChangelogPublished, siteChangelogVersion } from '@/lib/site-changelog'
import type { SiteChangelogPlateProps } from '@/types/interfaces/site-changelog'
import { DOT_GROUND_CLASS, EDGE_SURFACE_CLASS } from '@repo/ui/constants/tones'
import { PixelGlyphs } from '@repo/ui/components/pixel-glyphs'
import { m } from '@repo/messages/paraglide/messages'
import { Reveal } from '@repo/ui/components/reveal'
import { cn } from '@repo/ui/lib/utils'

export function SiteChangelogPlate({ detail }: SiteChangelogPlateProps) {
  const version = detail.version ?? ''
  const published = siteChangelogPublished(detail)
  const foot = m['site.changelog.plateFoot']({
    subject: detail.subject ?? '',
    status: published ? m['site.changelog.onNpm']() : m['site.changelog.notOnNpm'](),
  })

  return (
    <Reveal when="load" delay={0.16} className={SITE_CHANGELOG_PLATE_CLASS}>
      <figure
        role="img"
        aria-label={m['site.changelog.plateLabel']({
          version: siteChangelogVersion(version),
          foot,
        })}
        className={cn(EDGE_SURFACE_CLASS, 'overflow-hidden')}
      >
        <div className={cn(DOT_GROUND_CLASS, SITE_CHANGELOG_PLATE_FIELD_CLASS)}>
          <PixelGlyphs text={version} live className={SITE_CHANGELOG_PLATE_GLYPHS_CLASS} />
        </div>
        <figcaption className={SITE_CHANGELOG_PLATE_FOOT_CLASS}>
          <span
            aria-hidden
            className={cn(
              SITE_CHANGELOG_MARK_CLASS,
              published ? SITE_CHANGELOG_ON_MARK_CLASS : SITE_CHANGELOG_OFF_MARK_CLASS,
            )}
          />
          {foot}
        </figcaption>
      </figure>
    </Reveal>
  )
}
