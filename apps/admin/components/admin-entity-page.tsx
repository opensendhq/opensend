import { AdminFacts } from '@/components/admin-facts'
import {
  ADMIN_FACTS_WAIT_CLASS,
  ADMIN_STACK_CLASS,
  ADMIN_TIGHT_STACK_CLASS,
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
  figures,
  actions,
  tabs,
  tabsLabel,
  tab,
  onTab,
  overview,
  children,
}: AdminEntityPageProps<Value>) {
  const held = facts ? (
    <AdminFacts items={facts} columns={factColumns} />
  ) : (
    <Skeleton className={ADMIN_FACTS_WAIT_CLASS} />
  )
  const summary = figures ? (
    <div className={ADMIN_TIGHT_STACK_CLASS}>
      {held}
      {figures}
    </div>
  ) : (
    held
  )

  return (
    <ShellPage
      eyebrow={eyebrow}
      description={description}
      actions={actions}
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
