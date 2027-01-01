import { SiteLinkCells } from '@/components/site/site-link-cells'
import { homepageSiteSiblings } from '@/lib/homepage-site'
import { SitePageContext } from '@/lib/site-page-context'
import { m } from '@repo/messages/paraglide/messages'
import { use } from 'react'

export function SiteRelated() {
  const page = use(SitePageContext)
  const more = page ? homepageSiteSiblings(page) : []

  if (!page?.menu || more.length === 0) return null

  return (
    <SiteLinkCells
      heading={m['homepage.pages.more']({ section: page.menu.label() })}
      cells={more.map(({ id, to, title, lede, icon, mark, soon }) => ({
        id,
        to: to ?? page.link.to ?? '',
        title: title(),
        lede: lede(),
        icon,
        mark,
        soon,
      }))}
    />
  )
}
