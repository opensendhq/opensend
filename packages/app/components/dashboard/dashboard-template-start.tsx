import { DashboardStarterBrowser } from '@/components/dashboard/dashboard-starter-browser'
import { DashboardStarterStyleChoice } from '@/components/dashboard/dashboard-starter-style-choice'
import {
  DASHBOARD_STARTER_BLANKS,
  DASHBOARD_STARTER_CACHE,
  DASHBOARD_STARTER_FOOT_CLASS,
  DASHBOARD_STARTER_HINTS,
  DASHBOARD_STARTER_HINTS_CLASS,
  DASHBOARD_TEMPLATE_START_BODY_CLASS,
  DASHBOARD_TEMPLATE_START_CLASS,
  DASHBOARD_TEMPLATE_START_DESCRIPTION,
  DASHBOARD_TEMPLATE_START_FAILED_DETAIL,
  DASHBOARD_TEMPLATE_START_FAILED_TITLE,
  DASHBOARD_TEMPLATE_START_FOOT_CLASS,
  DASHBOARD_TEMPLATE_START_FOOT_ROW_CLASS,
  DASHBOARD_TEMPLATE_START_LABEL,
  DASHBOARD_TEMPLATE_START_SUBMIT,
  DASHBOARD_TEMPLATE_START_SUBMITS,
  DASHBOARD_TEMPLATE_START_TITLE,
} from '@/constants/dashboard-starters'
import { useDashboardStarterGallery } from '@/hooks/use-dashboard-starter-gallery'
import { designStarter } from '@/lib/dashboard-design-studio'
import type {
  DashboardStarterChoice,
  DashboardTemplateStartProps,
} from '@/types/interfaces/dashboard-starters'
import { valuesOf } from '@repo/api/constants/sets'
import { shownMessage } from '@repo/client/lib/shown-error'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { Button } from '@repo/ui/components/button'
import { KeyHints } from '@repo/ui/components/key-hints'
import { PanelTitle } from '@repo/ui/components/panel-title'
import { PANEL_TITLE_SIZES } from '@repo/ui/constants/ui'
import { toast } from '@repo/ui/lib/toast'
import { useQueryClient } from '@tanstack/react-query'
import { useMemo } from 'react'

export function DashboardTemplateStart({
  subject,
  onBlocks,
  onStarter,
  onWrite,
}: DashboardTemplateStartProps) {
  const starterHints = useMemo(() => DASHBOARD_STARTER_HINTS(), [])
  const api = useDashboard()
  const client = useQueryClient()

  const start = async (choice: DashboardStarterChoice) => {
    if (choice.blank === DASHBOARD_STARTER_BLANKS.BLANK_HTML) return onWrite()
    if (!choice.starter || !choice.style) return onBlocks(designStarter())
    try {
      const drawn = await client.fetchQuery(
        api.templates.starter.queryOptions(
          { id: choice.starter, style: choice.style },
          DASHBOARD_STARTER_CACHE,
        ),
      )
      onStarter({
        design: drawn.design,
        subject: subject.trim() || drawn.subject,
        defaults: drawn.defaults,
      })
    } catch (error) {
      toast.error(DASHBOARD_TEMPLATE_START_FAILED_TITLE(), {
        description: shownMessage(error, () => DASHBOARD_TEMPLATE_START_FAILED_DETAIL()),
      })
      throw error
    }
  }

  const gallery = useDashboardStarterGallery({
    open: true,
    named: false,
    onOpenChange: () => undefined,
    onCreate: start,
  })
  const { starter, style } = gallery
  const blank = valuesOf(DASHBOARD_STARTER_BLANKS).find((each) => each === gallery.picked)

  return (
    <form
      aria-label={DASHBOARD_TEMPLATE_START_LABEL()}
      className={DASHBOARD_TEMPLATE_START_CLASS}
      onSubmit={(event) => {
        event.preventDefault()
        void gallery.create()
      }}
    >
      <div className={DASHBOARD_TEMPLATE_START_BODY_CLASS}>
        <PanelTitle
          size={PANEL_TITLE_SIZES.COMPACT}
          title={DASHBOARD_TEMPLATE_START_TITLE()}
          description={DASHBOARD_TEMPLATE_START_DESCRIPTION()}
        />
        <DashboardStarterBrowser gallery={gallery} />
      </div>
      <div className={DASHBOARD_TEMPLATE_START_FOOT_CLASS}>
        <div className={DASHBOARD_TEMPLATE_START_FOOT_ROW_CLASS}>
          <div className={DASHBOARD_STARTER_FOOT_CLASS}>
            <KeyHints hints={starterHints} className={DASHBOARD_STARTER_HINTS_CLASS} />
            {starter && style && starter.styles.length > 1 ? (
              <DashboardStarterStyleChoice
                starter={starter}
                value={style}
                disabled={gallery.busy}
                onValueChange={gallery.restyle}
              />
            ) : null}
          </div>
          <Button
            type="submit"
            defaultAction
            disabled={!gallery.canCreate}
            isLoading={gallery.busy}
          >
            {blank
              ? DASHBOARD_TEMPLATE_START_SUBMITS[blank]?.()
              : DASHBOARD_TEMPLATE_START_SUBMIT()}
          </Button>
        </div>
      </div>
    </form>
  )
}
