import { DesignSystemExample } from '@/components/design-system/design-system-example'
import { DashboardStatus } from '@/components/dashboard/dashboard-status'
import { DESIGN_SYSTEM_API_LANGUAGE_LIST } from '@/constants/design-system-api'
import { DASHBOARD_SCREENS } from '@/constants/dashboard'
import {
  DASHBOARD_PLAN_CAPTION,
  DASHBOARD_PLAN_ITEMS,
  DASHBOARD_PLAN_TITLE,
} from '@/constants/dashboard-plan'
import { useDesignSystemApiLanguage } from '@/hooks/use-design-system-api-language'
import { dashboardApiExamples } from '@/lib/dashboard-api-docs'
import { designSystemApiResource, designSystemApiSections } from '@/lib/design-system-api'
import { ApiReference } from '@repo/ui/components/api-reference'
import { PlanUsage } from '@repo/ui/components/plan-usage'
import { useMemo } from 'react'

export function DesignSystemReference() {
  const designSystemApiLanguageList = useMemo(() => DESIGN_SYSTEM_API_LANGUAGE_LIST(), [])
  const planItems = useMemo(() => DASHBOARD_PLAN_ITEMS(), [])
  const examples = useMemo(() => dashboardApiExamples(), [])
  const { language, setLanguage } = useDesignSystemApiLanguage()
  const resource = designSystemApiResource(DASHBOARD_SCREENS.TEMPLATES)

  return (
    <>
      <DesignSystemExample
        title="Plan and limits"
        uses={['plan-usage', 'usage-meter', 'status-dot']}
        note="<PlanUsage plan items visible> · the closest limits first, the rest on one click"
        bodyClassName="flex flex-wrap items-start gap-6 p-6"
      >
        <PlanUsage
          plan={DASHBOARD_PLAN_TITLE()}
          items={planItems}
          moreLabel="All limits"
          lessLabel="Closest to the limit"
          caption={DASHBOARD_PLAN_CAPTION()}
          className="bg-background w-60"
        />
        <div className="grid gap-3">
          <p className="flex items-center gap-2 text-sm">
            Status
            <DashboardStatus />
          </p>
          <p className="text-muted-foreground max-w-sm text-support leading-5">
            The card sits at the foot of the sidebar, so nobody has to open settings to see how
            close a limit is. The status mark sits beside Status in the account menu: a dot, and
            the state in words while the pointer is on it.
          </p>
        </div>
      </DesignSystemExample>
      <DesignSystemExample
        title="API reference"
        uses={['api-reference', 'api-sections', 'code-figure', 'copy-button']}
        note="<ApiReference languages language sections> · agents first, then the CLI, cURL and every SDK"
        className="bg-background"
        bodyClassName="block p-4"
      >
        <div className="flex h-[520px] max-w-[560px] flex-col overflow-hidden rounded-lg border">
          <p className="shrink-0 px-4 pt-3 text-sm font-semibold">{resource.title}</p>
          <ApiReference
            languages={designSystemApiLanguageList}
            language={language}
            onLanguageChange={setLanguage}
            languageLabel="Language"
            sections={designSystemApiSections(resource, language, examples)}
            copyLabel="Copy"
          />
        </div>
      </DesignSystemExample>
    </>
  )
}
