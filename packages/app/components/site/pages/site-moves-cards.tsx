import {
  SITE_MOVES_CARD_CLASS,
  SITE_MOVES_CARD_GHOST_CLASS,
  SITE_MOVES_CARD_TILE_CLASS,
  SITE_MOVES_CARDS_CLASS,
} from '@/constants/site-moves'
import { LanguageMark } from '@repo/ui/components/docs/language-mark'
import { HOMEPAGE_SENDER_BRANDS } from '@/constants/homepage-brands'
import { SITE_MIGRATE_LINKS } from '@/constants/site-migrate-links'
import { HOMEPAGE_INSET_CLASS } from '@/constants/homepage'
import { Reveal } from '@repo/ui/components/reveal'
import { cn } from '@repo/ui/lib/utils'
import { Link } from 'react-router'

export function SiteMovesCards() {
  return (
    <Reveal
      as="ul"
      data-cascade="deep"
      className={cn(HOMEPAGE_INSET_CLASS, SITE_MOVES_CARDS_CLASS)}
    >
      {SITE_MIGRATE_LINKS.map((link) =>
        link.to && link.mark ? (
          <li key={link.id} className="grid min-w-0">
            <Link to={link.to} className={SITE_MOVES_CARD_CLASS}>
              <LanguageMark
                mono
                language={link.mark}
                brands={HOMEPAGE_SENDER_BRANDS}
                className={SITE_MOVES_CARD_GHOST_CLASS}
              />
              <span className={SITE_MOVES_CARD_TILE_CLASS}>
                <LanguageMark
                  language={link.mark}
                  brands={HOMEPAGE_SENDER_BRANDS}
                  className="size-10"
                />
              </span>
              <span className="grid gap-1.5">
                <span className="text-foreground text-[21px] leading-7 font-medium tracking-[-0.02em]">
                  {(link.name ?? link.title)()}
                </span>
                <span className="text-muted-foreground text-[14px] leading-6 text-balance">
                  {link.lede()}
                </span>
              </span>
            </Link>
          </li>
        ) : null,
      )}
    </Reveal>
  )
}
