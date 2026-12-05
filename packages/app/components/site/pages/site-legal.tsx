import { DocsBlocks } from '@/components/docs/docs-blocks'
import { DocsHeading } from '@/components/docs/docs-heading'
import { DocsToc } from '@/components/docs/docs-toc'
import { DocsTocInline } from '@/components/docs/docs-toc-inline'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { SiteHero } from '@/components/site/site-hero'
import { SitePage } from '@/components/site/site-page'
import { DOCS_COLUMN_CLASS, DOCS_SECTION_CLASS } from '@/constants/docs'
import { HOMEPAGE_INSET_CLASS } from '@/constants/homepage'
import type { SiteLegalProps } from '@/types/interfaces/site-legal'
import { Warning } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { MoreLink } from '@repo/ui/components/more-link'
import { Notice } from '@repo/ui/components/notice'
import { Reveal } from '@repo/ui/components/reveal'
import { FEATURE_TONES } from '@repo/ui/constants/tones'
import { cn } from '@repo/ui/lib/utils'

export function SiteLegal({ lead, rest, notice, sections }: SiteLegalProps) {
  const numbered = sections.map((section, index) => ({
    ...section,
    title: m['site.legal.numbered']({ number: index + 1, title: section.title }),
  }))
  const anchors = numbered.map((section) => ({ id: section.id, label: section.title }))

  return (
    <SitePage tone={FEATURE_TONES.NEUTRAL} closing={false}>
      <SiteHero lead={lead} rest={rest} />
      <HomepageSection>
        <div className="flex min-w-0">
          <article className={cn(HOMEPAGE_INSET_CLASS, 'min-w-0 flex-1 py-12 lg:py-16')}>
            <div className={cn(DOCS_COLUMN_CLASS, 'mx-0')}>
              <Notice tone="warn" icon={Warning}>
                <p className="min-w-0 text-sm leading-6">{notice}</p>
              </Notice>
              <DocsTocInline anchors={anchors} />
              <div className="mt-12 grid grid-cols-1 gap-14">
                {numbered.map((section) => (
                  <Reveal as="section" key={section.id} className={DOCS_SECTION_CLASS}>
                    <DocsHeading id={section.id}>{section.title}</DocsHeading>
                    <DocsBlocks blocks={section.blocks} />
                    {section.links ? (
                      <div className="flex flex-wrap gap-x-6 gap-y-2">
                        {section.links.map((link) => (
                          <MoreLink
                            key={link.id}
                            to={link.to ?? link.href ?? ''}
                            external={Boolean(link.href)}
                            className="no-underline"
                          >
                            {link.label}
                          </MoreLink>
                        ))}
                      </div>
                    ) : null}
                  </Reveal>
                ))}
              </div>
            </div>
          </article>
          <DocsToc anchors={anchors} />
        </div>
      </HomepageSection>
    </SitePage>
  )
}
