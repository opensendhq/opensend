import { DOCS_START_CELL_CLASS, DOCS_START_LINKS } from '@/constants/docs-start'
import { ArrowRight } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { PixelCorner } from '@repo/ui/components/pixel-corner'
import { ToneTile } from '@repo/ui/components/tone-tile'
import { TONE_CELL_CORNER_CLASS, TONE_TILE_GROUP_CLASS } from '@repo/ui/constants/tones'
import { cn } from '@repo/ui/lib/utils'
import { Link } from 'react-router'

export function DocsStartLinks() {
  return (
    <nav aria-label={m['docs.start.linksLabel']()} className="border-t">
      <ul className="bg-border grid gap-px sm:grid-cols-2 lg:grid-cols-3">
        {DOCS_START_LINKS.map((link) => (
          <li key={link.id} className="grid min-w-0">
            <Link
              to={link.to}
              data-tone={link.tone}
              className={cn(TONE_TILE_GROUP_CLASS, DOCS_START_CELL_CLASS)}
            >
              <PixelCorner flipped className={cn(TONE_CELL_CORNER_CLASS, 'size-10')} />
              <span className="flex items-center justify-between gap-3">
                <ToneTile icon={link.icon} lively />
                <ArrowRight
                  aria-hidden
                  className="text-muted-foreground size-4 opacity-0 transition-hover group-hover/tile:opacity-100 group-focus-visible/tile:opacity-100"
                />
              </span>
              <span className="text-foreground mt-2 text-[15px] font-medium leading-5">
                {link.title()}
              </span>
              <span className="text-muted-foreground text-[13px] leading-5">{link.line()}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
