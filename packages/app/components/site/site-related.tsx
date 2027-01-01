import { HomepageSection } from '@/components/homepage/homepage-section'
import { HOMEPAGE_INSET_CLASS } from '@/constants/homepage'
import { SITE_RELATED_COLUMNS_CLASSES } from '@/constants/site'
import { homepageSiblingColumns, homepageSiteSiblings } from '@/lib/homepage-site'
import { SitePageContext } from '@/lib/site-page-context'
import { ArrowRight } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { Badge } from '@repo/ui/components/badge'
import { LanguageMark } from '@repo/ui/components/docs/language-mark'
import { Reveal } from '@repo/ui/components/reveal'
import { TIMELINE_TONES } from '@repo/ui/constants/shell'
import { STRIP_LABEL_CLASS } from '@repo/ui/constants/tones'
import { gridRest } from '@repo/ui/lib/grid-rest'
import { cn } from '@repo/ui/lib/utils'
import { use } from 'react'
import { Link } from 'react-router'

export function SiteRelated() {
  const page = use(SitePageContext)
  const more = page ? homepageSiteSiblings(page) : []

  if (!page?.menu || more.length === 0) return null

  const columns = homepageSiblingColumns(more.length)
  const rest = gridRest(more.length, columns)

  return (
    <HomepageSection className="bg-border grid gap-px">
      <h2
        className={cn(
          HOMEPAGE_INSET_CLASS,
          STRIP_LABEL_CLASS,
          'bg-background text-muted-foreground py-5',
        )}
      >
        {m['homepage.pages.more']({ section: page.menu.label() })}
      </h2>
      <Reveal
        as="ul"
        data-cascade="deep"
        className={cn('bg-border grid gap-px sm:grid-cols-2', SITE_RELATED_COLUMNS_CLASSES[columns])}
      >
        {more.map((link) => {
          const Mark = link.icon

          return (
            <li key={link.id} className="bg-background grid">
              <Link
                to={link.to ?? page.link.to ?? ''}
                className="hover:bg-card focus-visible:bg-card grid grid-cols-[auto_1fr] content-start gap-x-2.5 gap-y-2 p-6 no-underline outline-none transition-hover sm:p-8"
              >
                <span className="text-foreground flex min-h-5 items-center">
                  {link.mark ? (
                    <LanguageMark language={link.mark} className="size-5" />
                  ) : Mark ? (
                    <Mark className="size-5" />
                  ) : (
                    <ArrowRight className="size-4" />
                  )}
                </span>
                <span className="text-foreground col-span-2 mt-2 text-[15px] font-medium">
                  {link.title()}
                </span>
                <span className="text-muted-foreground col-span-2 text-[13px] leading-5">
                  {link.lede()}
                </span>
                {link.soon ? (
                  <span className="col-start-2 row-start-1 flex h-5 items-center">
                    <Badge variant={TIMELINE_TONES.NEUTRAL}>{m['homepage.menu.soon']()}</Badge>
                  </span>
                ) : null}
              </Link>
            </li>
          )
        })}
        {more.length % 2 ? (
          <li aria-hidden className="bg-background max-sm:hidden lg:hidden" />
        ) : null}
        {rest ? (
          <li
            aria-hidden
            style={{ gridColumn: `span ${rest}` }}
            className="bg-background max-lg:hidden"
          />
        ) : null}
      </Reveal>
    </HomepageSection>
  )
}
