import { SiteShareCard } from '@/components/site/site-share-card'
import { SiteShareHomeConsole } from '@/components/site/site-share-home-console'
import { SiteShareHomeGrid } from '@/components/site/site-share-home-grid'
import { SiteShareHomeHeadline } from '@/components/site/site-share-home-headline'
import { DESIGN_SYSTEM_ICON_CONTEXT } from '@/constants/design-system'
import { SHARE_SHEET_CLASS } from '@/constants/site-share'
import { shareCards } from '@/lib/site-share'
import { IconContext } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { useDesignSystemScope } from '@repo/ui/hooks/use-design-system-scope'

export function SiteShareSheetPage() {
  useDesignSystemScope()
  const cards = shareCards()

  return (
    <IconContext.Provider value={DESIGN_SYSTEM_ICON_CONTEXT}>
      <main data-share-count={cards.length} className={SHARE_SHEET_CLASS}>
        <div className="grid gap-1">
          <h1 className="text-foreground text-base font-medium">{m['site.share.sheetTitle']()}</h1>
          <p className="text-muted-foreground">{m['site.share.sheetLine']()}</p>
        </div>
        {cards.slice(0, 1).map((card) => (
          <figure key={card.path} data-share-drafts className="grid gap-10">
            <SiteShareHomeConsole card={card} />
            <SiteShareHomeGrid card={card} />
            <SiteShareHomeHeadline card={card} />
          </figure>
        ))}
        {cards.map((card) => (
          <figure key={card.id} className="grid max-w-full gap-3 overflow-x-auto">
            <SiteShareCard card={card} />
            <figcaption className="text-muted-foreground text-[13px]">{card.path}</figcaption>
          </figure>
        ))}
      </main>
    </IconContext.Provider>
  )
}
