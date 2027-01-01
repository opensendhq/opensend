import { HomepageSection } from '@/components/homepage/homepage-section'
import { HOMEPAGE_INSET_CLASS } from '@/constants/homepage'
import { SITE_RELATED_COLUMNS_CLASSES } from '@/constants/site'
import { homepageSiblingColumns } from '@/lib/homepage-site'
import type { SiteLinkCellsProps } from '@/types/interfaces/site'
import { ArrowRight } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { Badge } from '@repo/ui/components/badge'
import { LanguageMark } from '@repo/ui/components/docs/language-mark'
import { Reveal } from '@repo/ui/components/reveal'
import { TIMELINE_TONES } from '@repo/ui/constants/shell'
import { STRIP_LABEL_CLASS } from '@repo/ui/constants/tones'
import { gridRest } from '@repo/ui/lib/grid-rest'
import { cn } from '@repo/ui/lib/utils'
import { Link } from 'react-router'

export function SiteLinkCells({ heading, cells, children }: SiteLinkCellsProps) {
  const columns = homepageSiblingColumns(cells.length)
  const rest = gridRest(cells.length, columns)

  return (
    <HomepageSection className="bg-border grid gap-px">
      <div
        className={cn(
          HOMEPAGE_INSET_CLASS,
          'bg-background flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-5',
        )}
      >
        <h2 className={cn(STRIP_LABEL_CLASS, 'text-muted-foreground')}>{heading}</h2>
        {children}
      </div>
      <Reveal
        as="ul"
        data-cascade="deep"
        className={cn('bg-border grid gap-px sm:grid-cols-2', SITE_RELATED_COLUMNS_CLASSES[columns])}
      >
        {cells.map(({ id, to, title, lede, icon: Mark, mark, soon }) => (
          <li key={id} className="bg-background grid">
            <Link
              to={to}
              className="hover:bg-card focus-visible:bg-card grid grid-cols-[auto_1fr] content-start gap-x-2.5 gap-y-2 p-6 no-underline outline-none transition-hover sm:p-8"
            >
              <span className="text-foreground flex min-h-5 items-center">
                {mark ? (
                  <LanguageMark language={mark} className="size-5" />
                ) : Mark ? (
                  <Mark className="size-5" />
                ) : (
                  <ArrowRight className="size-4" />
                )}
              </span>
              <span className="text-foreground col-span-2 mt-2 text-[15px] font-medium">
                {title}
              </span>
              <span className="text-muted-foreground col-span-2 text-[13px] leading-5">{lede}</span>
              {soon ? (
                <span className="col-start-2 row-start-1 flex h-5 items-center">
                  <Badge variant={TIMELINE_TONES.NEUTRAL}>{m['homepage.menu.soon']()}</Badge>
                </span>
              ) : null}
            </Link>
          </li>
        ))}
        {cells.length % 2 ? (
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
