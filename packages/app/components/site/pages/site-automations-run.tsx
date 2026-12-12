import { DashboardAutomationRunSteps } from '@/components/dashboard/dashboard-automation-run-steps'
import { SiteWindow } from '@/components/site/site-window'
import { DASHBOARD_RUN_LOOKS } from '@/constants/dashboard-automation-text'
import {
  SITE_AUTOMATIONS_RUN_BODY_CLASS,
  SITE_AUTOMATIONS_RUN_FACT_IDS,
  SITE_AUTOMATIONS_RUN_REST_STEPS,
  SITE_AUTOMATIONS_RUN_STEP_MS,
} from '@/constants/site-automations'
import { editorRunFacts } from '@/lib/dashboard-automation-editor-runs'
import { siteAutomationsRun } from '@/lib/site-automations'
import { FlowArrow } from '@phosphor-icons/react'
import { DASHBOARD_RUN_STATUSES } from '@repo/api/constants/dashboard-automations'
import { m } from '@repo/messages/paraglide/messages'
import { Badge } from '@repo/ui/components/badge'
import { PropertyList } from '@repo/ui/components/property-list'
import { useAliveValue } from '@repo/ui/hooks/use-alive-value'
import { useCycle } from '@repo/ui/hooks/use-cycle'
import { useStillMotion } from '@repo/ui/hooks/use-still-motion'
import { useMemo, useRef } from 'react'

export function SiteAutomationsRun() {
  const figure = useRef<HTMLDivElement>(null)
  const alive = useAliveValue(figure)
  const still = useStillMotion()
  const run = useMemo(() => siteAutomationsRun(), [])
  const total = run?.steps.length ?? 0
  const turn = useCycle(total + SITE_AUTOMATIONS_RUN_REST_STEPS, SITE_AUTOMATIONS_RUN_STEP_MS, alive)
  const shown = still ? total : Math.min(turn + 1, total)

  if (!run) return null

  const look =
    DASHBOARD_RUN_LOOKS()[shown < total ? DASHBOARD_RUN_STATUSES.RUNNING : run.status]

  return (
    <div ref={figure} className="min-w-0">
      <SiteWindow
        label={m['site.automations.runWindow']()}
        title={
          <>
            <FlowArrow aria-hidden className="text-muted-foreground size-4 shrink-0" />
            <span className="min-w-0 flex-1 truncate font-mono text-xs">{run.email}</span>
            <Badge variant={look.badge}>{look.label}</Badge>
          </>
        }
      >
        <div className={SITE_AUTOMATIONS_RUN_BODY_CLASS}>
          <PropertyList
            columns={2}
            items={editorRunFacts(run).filter((fact) =>
              SITE_AUTOMATIONS_RUN_FACT_IDS.includes(fact.id),
            )}
          />
          <DashboardAutomationRunSteps steps={run.steps.slice(0, shown)} />
        </div>
      </SiteWindow>
    </div>
  )
}
