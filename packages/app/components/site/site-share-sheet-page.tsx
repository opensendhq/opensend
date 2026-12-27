import { SHARE_SHEET_CLASS } from '@/constants/site-share'
import { SHARE_CARD_HOME_ID } from '@/constants/site-share-ids'
import { useDesignSystemScope } from '@repo/ui/hooks/use-design-system-scope'
import { DESIGN_SYSTEM_ICON_CONTEXT } from '@/constants/design-system-context'
import { SiteShareHome } from '@/components/site/site-share-home'
import { SiteShareCard } from '@/components/site/site-share-card'
import { m } from '@repo/messages/paraglide/messages'
import { IconContext } from '@phosphor-icons/react'
import { shareCards } from '@/lib/site-share'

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
        {cards.map((card) => (
          <figure key={card.id} className="grid max-w-full gap-3 overflow-x-auto">
            {card.id === SHARE_CARD_HOME_ID ? (
              <SiteShareHome card={card} />
            ) : (
              <SiteShareCard card={card} />
            )}
            <figcaption className="text-muted-foreground text-[13px]">{card.path}</figcaption>
          </figure>
        ))}
      </main>
    </IconContext.Provider>
  )
}
