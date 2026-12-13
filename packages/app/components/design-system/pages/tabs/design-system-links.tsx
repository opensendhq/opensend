import { DesignSystemExample } from '@/components/design-system/design-system-example'
import { DESIGN_SYSTEM_SEGMENTED_SIZES } from '@/constants/design-system'
import {
  DESIGN_SYSTEM_FIGURE_LINK_METAS,
  DESIGN_SYSTEM_LINKS_NAV_LINKS,
  DESIGN_SYSTEM_LINKS_NAV_SECTIONS,
  DESIGN_SYSTEM_LINKS_VIEW_DEFAULT,
  DESIGN_SYSTEM_LINKS_VIEW_PARAM,
  DESIGN_SYSTEM_LINKS_VIEWS,
} from '@/constants/design-system-links'
import {
  ListItem,
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from '@repo/ui/components/navigation-menu'
import { FigureLinks } from '@repo/ui/components/figure-links'
import { SegmentedLinks } from '@repo/ui/components/segmented-links'
import type { SegmentedLinkItem } from '@repo/ui/types/interfaces/ui'
import { Link, useLocation } from 'react-router'

export function DesignSystemLinks() {
  const { pathname, search, hash } = useLocation()
  const view =
    new URLSearchParams(search).get(DESIGN_SYSTEM_LINKS_VIEW_PARAM) ??
    DESIGN_SYSTEM_LINKS_VIEW_DEFAULT
  const current = hash.slice(1)
  const keepingHash = (items: SegmentedLinkItem[]) =>
    items.map((item) => ({ ...item, href: `${item.href}${hash}` }))
  const sectionHref = (id: string) => `${search}#${id}`

  return (
    <>
      <DesignSystemExample
        title="Segmented links" uses={['segmented-links']}
        note="<SegmentedLinks items value size>"
        bodyClassName="flex-col items-start gap-5"
      >
        {DESIGN_SYSTEM_SEGMENTED_SIZES.map(({ size, label }) => (
          <div key={size} className="flex w-full min-w-0 flex-wrap items-center gap-x-4 gap-y-2">
            <SegmentedLinks
              items={keepingHash(DESIGN_SYSTEM_LINKS_VIEWS)}
              value={view}
              size={size}
              className="min-w-0 max-md:w-full"
              aria-label={label}
            />
            <span className="text-muted-foreground font-mono text-xs">{label}</span>
          </div>
        ))}
        <p className="text-muted-foreground text-sm">
          Every segment is a link, so the address holds the choice and every row follows it:{' '}
          <code className="text-foreground font-mono text-xs">
            {pathname}
            {search}
          </code>
        </p>
      </DesignSystemExample>
      <DesignSystemExample
        title="Figure links" uses={['figure-links']}
        note="<FigureLinks items value keepLabels wrapped> · the hairline cells of FigureTabs, where every cell is a link"
        bodyClassName="flex-col items-stretch gap-4"
      >
        <FigureLinks
          items={keepingHash(DESIGN_SYSTEM_LINKS_VIEWS).map((item) => ({
            ...item,
            meta: DESIGN_SYSTEM_FIGURE_LINK_METAS[item.value],
          }))}
          value={view}
          keepLabels
          className="border-y"
          aria-label="Figure links"
        />
        <p className="text-muted-foreground text-sm">
          The public site's tab row when each tab is a page of its own, as the changelog's tracks
          are. A meta line under each label carries a version, a day or a count.
        </p>
      </DesignSystemExample>
      <DesignSystemExample
        title="Navigation menu" uses={['navigation-menu']}
        note="<NavigationMenuTrigger> <NavigationMenuContent nudge> <ListItem title href icon badge disabled>"
        className="bg-background"
        bodyClassName="block p-4"
      >
        <div className="bg-card rounded-lg border">
          <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-2 border-b px-4 py-2">
            <span className="text-sm font-semibold tracking-[-0.01em]">example.com</span>
            <NavigationMenu>
              <NavigationMenuList>
                {DESIGN_SYSTEM_LINKS_NAV_SECTIONS.map((section) => (
                  <NavigationMenuItem key={section.id}>
                    <NavigationMenuTrigger
                      data-demo={`nav-${section.id}`}
                      aria-current={
                        section.items.some((item) => item.id === current) ? 'true' : undefined
                      }
                    >
                      {section.label}
                    </NavigationMenuTrigger>
                    <NavigationMenuContent nudge={section.nudge}>
                      <ul className="grid w-full gap-1 p-2 md:w-[560px] md:grid-cols-2">
                        {section.items.map((item) => (
                          <ListItem
                            key={item.id}
                            title={item.title}
                            href={sectionHref(item.id)}
                            icon={item.icon}
                            badge={item.badge}
                            disabled={item.disabled}
                          >
                            {item.blurb}
                          </ListItem>
                        ))}
                      </ul>
                    </NavigationMenuContent>
                  </NavigationMenuItem>
                ))}
                {DESIGN_SYSTEM_LINKS_NAV_LINKS.map((link) => (
                  <NavigationMenuItem key={link.id}>
                    <NavigationMenuLink asChild>
                      <Link
                        to={sectionHref(link.id)}
                        aria-current={link.id === current ? 'page' : undefined}
                        className={navigationMenuTriggerStyle()}
                      >
                        {link.label}
                      </Link>
                    </NavigationMenuLink>
                  </NavigationMenuItem>
                ))}
              </NavigationMenuList>
            </NavigationMenu>
          </div>
          <p className="text-muted-foreground flex h-56 items-end justify-center px-4 pb-5 text-center text-sm">
            Hover or click a section. Its panel opens over the page under the bar, and the
            section you pick stays marked.
          </p>
        </div>
      </DesignSystemExample>
    </>
  )
}
