import { AdminFacts } from '@/components/admin-facts'
import {
  ADMIN_FACTS_WAIT_CLASS,
  ADMIN_STACK_CLASS,
  ADMIN_TITLE_CLASS,
} from '@/constants/admin-data'
import type { AdminEntityPageProps } from '@/types/interfaces/admin-data'
import { PageTabs, TabsContent } from '@repo/ui/components/page-tabs'
import { ShellPage } from '@repo/ui/components/shell/shell-page'
import { Skeleton } from '@repo/ui/components/skeleton'

export function AdminEntityPage<Value extends string>({
  eyebrow,
  description,
  title,
  badges,
  loadingTitle,
  facts,
  factColumns,
  tabs,
  tabsLabel,
  tab,
  onTab,
  overview,
  children,
}: AdminEntityPageProps<Value>) {
  const summary = facts ? (
    <AdminFacts items={facts} columns={factColumns} />
  ) : (
    <Skeleton className={ADMIN_FACTS_WAIT_CLASS} />
  )

  return (
    <ShellPage
      eyebrow={eyebrow}
      description={description}
      title={
        <span className={ADMIN_TITLE_CLASS}>
          {title ?? loadingTitle}
          {badges}
        </span>
      }
    >
      <div className={ADMIN_STACK_CLASS}>
        {tabs && tab !== undefined && onTab ? (
          <PageTabs aria-label={tabsLabel} value={tab} onValueChange={onTab} items={tabs}>
            <TabsContent key={tab} value={tab} className="mt-6">
              {tab === overview ? summary : children}
            </TabsContent>
          </PageTabs>
        ) : (
          <>
            {summary}
            {children}
          </>
        )}
      </div>
    </ShellPage>
  )
}
