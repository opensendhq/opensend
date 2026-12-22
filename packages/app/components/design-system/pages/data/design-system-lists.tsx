import { DesignSystemExample } from '@/components/design-system/design-system-example'
import { DesignSystemListsPaging } from '@/components/design-system/pages/data/design-system-lists-paging'
import {
  DESIGN_SYSTEM_LISTS_GRID_COLUMNS,
  DESIGN_SYSTEM_LISTS_GRID_ROW_CLASS,
  DESIGN_SYSTEM_LISTS_GRID_ROW_HEIGHT,
  DESIGN_SYSTEM_LISTS_NAV_ITEMS,
  DESIGN_SYSTEM_LISTS_TABLE_GROUPS,
  DESIGN_SYSTEM_LISTS_TABLE_HEAD,
  DESIGN_SYSTEM_LISTS_TABLE_LABEL,
  DESIGN_SYSTEM_LISTS_TABLE_MONO_COLUMNS,
  DESIGN_SYSTEM_LISTS_TABLE_ROWS,
  DESIGN_SYSTEM_LISTS_TILE_COUNT,
  DESIGN_SYSTEM_LISTS_TILES,
  DESIGN_SYSTEM_LISTS_WIDE_HEAD,
  DESIGN_SYSTEM_LISTS_WIDE_LABEL,
  DESIGN_SYSTEM_LISTS_WIDE_ROWS,
} from '@/constants/design-system-lists'
import { EnvelopeSimple } from '@phosphor-icons/react'
import { ListItemContent } from '@repo/ui/components/list-item-content'
import { ResponsiveTable } from '@repo/ui/components/responsive-table'
import { ScrollArea } from '@repo/ui/components/scroll-area'
import { VirtualGrid } from '@repo/ui/components/virtual-grid'
import { NAVIGATION_MENU_LIST_ITEM_CLASS } from '@repo/ui/constants/ui'

export function DesignSystemLists() {

  return (
    <>
      <DesignSystemExample
        title="Responsive table"
        uses={['responsive-table']}
        note="<ResponsiveTable head rows groups cell wide> stacked cards below md, or with wide a table that scrolls"
        className="bg-background"
        bodyClassName="text-muted-foreground block space-y-4 p-4"
      >
        <ResponsiveTable
          label={DESIGN_SYSTEM_LISTS_TABLE_LABEL}
          head={DESIGN_SYSTEM_LISTS_TABLE_HEAD}
          rows={DESIGN_SYSTEM_LISTS_TABLE_ROWS}
          groups={DESIGN_SYSTEM_LISTS_TABLE_GROUPS}
          cell={(value, column) =>
            DESIGN_SYSTEM_LISTS_TABLE_MONO_COLUMNS.includes(column) ? (
              <code className="font-mono text-[12.5px] [overflow-wrap:anywhere]">{value}</code>
            ) : (
              value
            )
          }
        />
        <ResponsiveTable
          wide
          label={DESIGN_SYSTEM_LISTS_WIDE_LABEL}
          head={DESIGN_SYSTEM_LISTS_WIDE_HEAD}
          rows={DESIGN_SYSTEM_LISTS_WIDE_ROWS}
        />
      </DesignSystemExample>
      <DesignSystemExample
        title="Virtual grid"
        uses={['virtual-grid']}
        note="<VirtualGrid columns rowHeight> inside a <ScrollArea>"
        bodyClassName="block p-4"
      >
        <ScrollArea className="bg-background h-[320px] rounded-lg border">
          <div className="p-3 pb-0">
            <VirtualGrid
              items={DESIGN_SYSTEM_LISTS_TILES}
              itemKey={(tile) => tile.id}
              columns={DESIGN_SYSTEM_LISTS_GRID_COLUMNS}
              rowHeight={DESIGN_SYSTEM_LISTS_GRID_ROW_HEIGHT}
              rowClassName={DESIGN_SYSTEM_LISTS_GRID_ROW_CLASS}
              renderItem={(tile) => (
                <div className="bg-card flex h-16 min-w-0 items-center gap-3 rounded-lg border px-3">
                  <span className="bg-muted text-muted-foreground flex size-8 shrink-0 items-center justify-center rounded-md">
                    <EnvelopeSimple />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{tile.name}</p>
                    <p className="text-muted-foreground truncate text-support leading-5">{tile.detail}</p>
                  </div>
                  <span className="text-muted-foreground shrink-0 font-mono text-xs">
                    {tile.id}
                  </span>
                </div>
              )}
            />
          </div>
        </ScrollArea>
        <p className="text-muted-foreground mt-3 text-support leading-5">
          {DESIGN_SYSTEM_LISTS_TILE_COUNT} templates. Only the rows near the viewport are in the
          page, and the column count follows the width.
        </p>
      </DesignSystemExample>
      <DesignSystemExample
        title="List item"
        uses={['list-item-content']}
        note="<ListItemContent icon title badge>"
      >
        <ul className="bg-popover shadow-overlay w-80 rounded-xl border p-1.5">
          {DESIGN_SYSTEM_LISTS_NAV_ITEMS.map((item) => (
            <li key={item.id} className={NAVIGATION_MENU_LIST_ITEM_CLASS}>
              <ListItemContent
                icon={item.icon}
                iconClassName="size-3.5"
                title={item.title}
                badge={item.badge}
              >
                {item.blurb}
              </ListItemContent>
            </li>
          ))}
        </ul>
        <ul className="w-72 p-1.5">
          <li className={NAVIGATION_MENU_LIST_ITEM_CLASS}>
            <ListItemContent iconClassName="size-3.5" title="Without an icon">
              The title and the line under it keep their place.
            </ListItemContent>
          </li>
        </ul>
      </DesignSystemExample>
      
      <DesignSystemListsPaging />
      
    </>
  )
}
