import {
  DASHBOARD_API_CLOSE,
  DASHBOARD_API_COPY,
  DASHBOARD_API_LOADING,
  DASHBOARD_API_PANEL_NOTE,
  DASHBOARD_API_PANEL_TITLE,
  DASHBOARD_API_SDK,
  DASHBOARD_API_SDK_LIST,
  DASHBOARD_API_SDKS,
  DASHBOARD_API_SDKS_LABEL,
  DASHBOARD_API_TAB,
  DASHBOARD_API_TAB_ITEMS,
  DASHBOARD_API_TABS,
  DASHBOARD_API_TABS_LABEL,
} from '@/constants/dashboard-api'
import {
  SHELL_PANEL_HEAD_CLASS,
  SHELL_PANEL_SURFACE_CLASS,
  SHELL_PANEL_TITLE_CLASS,
} from '@repo/ui/constants/shell'
import {
  DESIGN_SYSTEM_API_FALLBACK_TITLE,
  DESIGN_SYSTEM_API_LANGUAGES,
} from '@/constants/design-system-api'
import {
  DASHBOARD_NOT_LOADED_DESCRIPTION,
  DASHBOARD_NOT_LOADED_TITLE,
} from '@/constants/dashboard-live'
import {
  API_REFERENCE_BODY_CLASS,
  API_REFERENCE_PANEL_CLASS,
} from '@repo/ui/constants/api-reference'
import { useDesignSystemApiLanguage } from '@/hooks/use-design-system-api-language'
import { DashboardApiGuide } from '@/components/dashboard/dashboard-api-guide'
import type { DashboardApiProps } from '@/types/interfaces/design-system-api'
import { DashboardApiLead } from '@/components/dashboard/dashboard-api-lead'
import { DASHBOARD_API_SECTIONS } from '@/constants/dashboard-api-sections'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import type { DashboardApiTab } from '@/types/types/design-system-api'
import { PageTabs, TabsContent } from '@repo/ui/components/page-tabs'
import { useDashboardApiDocs } from '@/hooks/use-dashboard-api-docs'
import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { designSystemApiSections } from '@/lib/design-system-api'
import { LedeSkeleton } from '@repo/ui/components/lede-skeleton'
import { ApiReference } from '@repo/ui/components/api-reference'
import { ApiSections } from '@repo/ui/components/api-sections'
import { ScrollFade } from '@repo/ui/components/scroll-fade'
import { dashboardApiResourceOf } from '@/lib/dashboard-api'
import { EmptySlot } from '@repo/ui/components/empty-slot'
import { retryAction } from '@repo/ui/lib/empty-slot'
import { Button } from '@repo/ui/components/button'
import { TONE_VALUES } from '@repo/ui/constants/ui'
import { useQuery } from '@tanstack/react-query'
import { Hint } from '@repo/ui/components/hint'
import { X } from '@phosphor-icons/react'
import { cn } from '@repo/ui/lib/utils'

export function DashboardApi({ screen, subject, onClose }: DashboardApiProps) {
  const apiSdkList = useMemo(() => DASHBOARD_API_SDK_LIST(), [])
  const api = useDashboard()
  const root = useRef<HTMLElement>(null)
  const heading = useId()
  const { language: chosen, setLanguage } = useDesignSystemApiLanguage()
  const [chosenTab, setTab] = useState<DashboardApiTab>(DASHBOARD_API_TAB)
  const section = DASHBOARD_API_SECTIONS()[screen]
  const methods = useQuery(
    api.methods.list.queryOptions({}, { staleTime: Number.POSITIVE_INFINITY }),
  )
  const docs = useDashboardApiDocs(screen)
  const resource = dashboardApiResourceOf(
    screen,
    section ?? { title: DESIGN_SYSTEM_API_FALLBACK_TITLE(), namespaces: [] },
    methods.data?.data ?? [],
  )
  const guide = docs.data?.guide ?? null
  const tabs = guide
    ? DASHBOARD_API_TAB_ITEMS()
    : DASHBOARD_API_TAB_ITEMS().filter((item) => item.value !== DASHBOARD_API_TABS.GUIDE)
  const tab = guide || chosenTab !== DASHBOARD_API_TABS.GUIDE ? chosenTab : DASHBOARD_API_TABS.API
  const sdk = DASHBOARD_API_SDKS.includes(chosen) ? chosen : DASHBOARD_API_SDK
  const language =
    tab === DASHBOARD_API_TABS.SDKS
      ? sdk
      : tab === DASHBOARD_API_TABS.MCP
        ? DESIGN_SYSTEM_API_LANGUAGES.AGENTS
        : DESIGN_SYSTEM_API_LANGUAGES.CURL
  const lead = tab === DASHBOARD_API_TABS.API ? docs.data?.api : docs.data?.languages[language]
  const sections = designSystemApiSections(resource, language, docs.data?.examples)

  useEffect(() => {
    root.current?.focus({ preventScroll: true })
  }, [])

  return (
    <section
      ref={root}
      tabIndex={-1}
      data-docs-panel=""
      aria-labelledby={heading}
      className={cn(SHELL_PANEL_SURFACE_CLASS, 'bg-transparent')}
      onKeyDown={(event) => {
        if (event.key !== 'Escape' || event.defaultPrevented) return
        event.preventDefault()
        onClose()
      }}
    >
      <header className={SHELL_PANEL_HEAD_CLASS}>
        <h2 id={heading} className={SHELL_PANEL_TITLE_CLASS}>
          {DASHBOARD_API_PANEL_TITLE()}
          {subject ? (
            <span className="text-muted-foreground ml-2 font-normal">{subject}</span>
          ) : null}
        </h2>
        <Hint label={DASHBOARD_API_CLOSE()} keys="esc">
          <Button
            type="button"
            variant="quiet"
            size="iconCompact"
            aria-label={DASHBOARD_API_CLOSE()}
            onClick={onClose}
          >
            <X />
          </Button>
        </Hint>
      </header>
      <p className="sr-only">{DASHBOARD_API_PANEL_NOTE()}</p>
      {methods.isError && !methods.data ? (
        <EmptySlot
          tone={TONE_VALUES.ERROR}
          title={DASHBOARD_NOT_LOADED_TITLE()}
          description={DASHBOARD_NOT_LOADED_DESCRIPTION()}
          action={retryAction(() => void methods.refetch())}
        />
      ) : methods.isPending || docs.isPending ? (
        <div role="status" aria-label={DASHBOARD_API_LOADING()} className="grid gap-6 p-4">
          <LedeSkeleton />
          <LedeSkeleton />
        </div>
      ) : (
        <PageTabs
          items={tabs}
          value={tab}
          onValueChange={setTab}
          aria-label={DASHBOARD_API_TABS_LABEL()}
          className="flex min-h-0 flex-1 flex-col"
          listClassName="shrink-0 px-4"
        >
          <TabsContent value={tab} className={API_REFERENCE_PANEL_CLASS}>
            {tab === DASHBOARD_API_TABS.SDKS ? (
              <ApiReference
                languages={apiSdkList}
                language={sdk}
                onLanguageChange={setLanguage}
                languageLabel={DASHBOARD_API_SDKS_LABEL()}
                sections={sections}
                copyLabel={DASHBOARD_API_COPY()}
                lead={<DashboardApiLead lead={lead} />}
              />
            ) : (
              <ScrollFade key={tab} className={API_REFERENCE_BODY_CLASS}>
                {tab === DASHBOARD_API_TABS.GUIDE && guide ? (
                  <DashboardApiGuide guide={guide} />
                ) : (
                  <>
                    <DashboardApiLead lead={lead} />
                    <ApiSections sections={sections} copyLabel={DASHBOARD_API_COPY()} />
                  </>
                )}
              </ScrollFade>
            )}
          </TabsContent>
        </PageTabs>
      )}
    </section>
  )
}
