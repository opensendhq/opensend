import { DesignSystemExample } from '@/components/design-system/design-system-example'
import {
  DESIGN_SYSTEM_PAGE_TAB_ITEMS,
  DESIGN_SYSTEM_PAGINATION_TOTAL,
  DESIGN_SYSTEM_SEGMENTED_ITEMS,
  DESIGN_SYSTEM_SEGMENTED_SIZES,
  DESIGN_SYSTEM_TAB_DEFAULT,
  DESIGN_SYSTEM_VIEW_DEFAULT,
  DESIGN_SYSTEM_VIEW_ITEMS,
} from '@/constants/design-system'
import { Code, FileCode, TextAlignLeft } from '@phosphor-icons/react'
import { PageTabs } from '@repo/ui/components/page-tabs'
import { Pagination } from '@repo/ui/components/pagination'
import { SegmentedTabs } from '@repo/ui/components/segmented-tabs'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@repo/ui/components/tabs'
import { PAGE_SIZES } from '@repo/ui/constants/lib'
import type { PageSize } from '@repo/ui/types/types/lib'
import { useState } from 'react'

export function DesignSystemTabs() {
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState<PageSize>(PAGE_SIZES[0])

  return (
    <>
      <DesignSystemExample
        title="Segmented tabs" uses={['segmented-tabs', 'tab-indicator']}
        note="<SegmentedTabs size>"
        bodyClassName="flex-col items-start gap-5"
      >
        {DESIGN_SYSTEM_SEGMENTED_SIZES.map(({ size, label }) => (
          <div key={size} className="flex w-full min-w-0 flex-wrap items-center gap-x-4 gap-y-2">
            <SegmentedTabs
              items={DESIGN_SYSTEM_SEGMENTED_ITEMS}
              size={size}
              className="min-w-0 max-w-full"
              defaultValue={DESIGN_SYSTEM_TAB_DEFAULT}
              aria-label={label}
            />
            <span className="text-muted-foreground font-mono text-xs">{label}</span>
          </div>
        ))}
        <div className="flex w-full min-w-0 flex-wrap items-center gap-x-4 gap-y-2">
          <SegmentedTabs
            items={DESIGN_SYSTEM_VIEW_ITEMS}
            size="toolbar"
            iconOnly
            defaultValue={DESIGN_SYSTEM_VIEW_DEFAULT}
            aria-label="View"
          />
          <span className="text-muted-foreground font-mono text-xs">iconOnly</span>
        </div>
      </DesignSystemExample>
      <DesignSystemExample title="Page tabs" uses={['page-tabs']} bodyClassName="block">
        <PageTabs
          items={DESIGN_SYSTEM_PAGE_TAB_ITEMS}
          defaultValue={DESIGN_SYSTEM_TAB_DEFAULT}
          aria-label="Workspace"
        >
          <TabsContent value="overview" className="text-muted-foreground mt-5 text-sm">
            The underline follows the selected tab. A tab can also be a link, so the address
            follows the tab.
          </TabsContent>
          <TabsContent value="domains" className="text-muted-foreground mt-5 text-sm">
            Domains you send from, with the state of each DNS record.
          </TabsContent>
          <TabsContent value="keys" className="text-muted-foreground mt-5 text-sm">
            Keys a program signs its requests with.
          </TabsContent>
          <TabsContent value="webhooks" className="text-muted-foreground mt-5 text-sm">
            Endpoints that hear about every delivery event.
          </TabsContent>
        </PageTabs>
      </DesignSystemExample>
      <DesignSystemExample title="Tabs" uses={['tabs']} bodyClassName="block">
        <Tabs defaultValue="html">
          <TabsList>
            <TabsTrigger value="html">
              <Code aria-hidden />
              HTML
            </TabsTrigger>
            <TabsTrigger value="text">
              <TextAlignLeft aria-hidden />
              Plain text
            </TabsTrigger>
            <TabsTrigger value="source">
              <FileCode aria-hidden />
              Source
            </TabsTrigger>
          </TabsList>
          <TabsContent value="html" className="text-muted-foreground mt-4 text-sm">
            The message as a mail app draws it.
          </TabsContent>
          <TabsContent value="text" className="text-muted-foreground mt-4 text-sm">
            The text part, for apps that show nothing else.
          </TabsContent>
          <TabsContent value="source" className="text-muted-foreground mt-4 text-sm">
            Every header and every byte, as it left.
          </TabsContent>
        </Tabs>
      </DesignSystemExample>
      <DesignSystemExample title="Pagination" uses={['pagination']} bodyClassName="block">
        <Pagination
          page={page}
          pageSize={pageSize}
          total={DESIGN_SYSTEM_PAGINATION_TOTAL}
          onPage={setPage}
          onPageSize={setPageSize}
          noun="emails"
        />
      </DesignSystemExample>
    </>
  )
}
