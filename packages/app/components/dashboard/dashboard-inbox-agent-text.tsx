import {
  DASHBOARD_AGENT_EXAMPLES,
  DASHBOARD_AGENT_TEXT_ROWS,
  DASHBOARD_TONE_LABELS,
  DASHBOARD_TONE_SAMPLES,
} from '@/constants/dashboard-inbox-copy'
import {
  DASHBOARD_INBOX_INSTRUCTIONS_MAX,
  DASHBOARD_INBOX_TONES,
} from '@repo/api/constants/dashboard-inboxes'
import type { DashboardInboxAgentTextProps } from '@/types/interfaces/dashboard-inboxes'
import { dashboardPlanAiPerDay } from '@repo/api/constants/dashboard-plans'
import { useDashboardWorkspace } from '@/hooks/use-dashboard-workspace'
import { SettingsSection } from '@repo/ui/components/settings/settings-section'
import { SettingsRow } from '@repo/ui/components/settings/settings-row'
import { DASHBOARD_FIELD_NONE } from '@/constants/dashboard-lists'
import { SearchSelect } from '@repo/ui/components/search-select'
import { dashboardFilterOf } from '@/lib/dashboard-filters'
import { Textarea } from '@repo/ui/components/textarea'
import { m } from '@repo/messages/paraglide/messages'
import { valuesOf } from '@repo/api/constants/sets'
import { Button } from '@repo/ui/components/button'
import { Badge } from '@repo/ui/components/badge'

export function DashboardInboxAgentText({
  values,
  running,
  disabled,
  onChange,
}: DashboardInboxAgentTextProps) {
  const { data: workspace } = useDashboardWorkspace()
  const reads = workspace
    ? [m['dashboard.inbox.agentPerDay']({ count: dashboardPlanAiPerDay(workspace.plan.id) })]
    : []

  return (
    <SettingsSection
      title={m['dashboard.inbox.agentTitle']()}
      description={[m['dashboard.inbox.agentDescription'](), ...reads].join(' ')}
      action={
        running === null ? null : (
          <Badge variant={running ? 'success' : 'neutral'} data-demo="agent-state">
            {running ? m['dashboard.inbox.agentOn']() : m['dashboard.inbox.agentOff']()}
          </Badge>
        )
      }
    >
      <SettingsRow
        label={m['dashboard.inbox.instructions']()}
        hint={m['dashboard.inbox.instructionsHint']()}
      >
        <div className="grid max-w-2xl gap-3">
          <Textarea
            value={values.instructions}
            onChange={(event) => onChange({ instructions: event.target.value })}
            placeholder={m['dashboard.inbox.instructionsPlaceholder']()}
            aria-label={m['dashboard.inbox.instructions']()}
            maxLength={DASHBOARD_INBOX_INSTRUCTIONS_MAX}
            rows={DASHBOARD_AGENT_TEXT_ROWS}
            disabled={disabled}
            data-demo="agent-instructions"
          />
          {values.instructions.trim() === '' ? (
            <div className="flex flex-wrap items-center gap-2" data-demo="agent-examples">
              <span className="text-muted-foreground text-sm">
                {m['dashboard.inbox.startFrom']()}
              </span>
              {DASHBOARD_AGENT_EXAMPLES.map((example) => (
                <Button
                  key={example.id}
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={disabled}
                  onClick={() =>
                    onChange({
                      instructions: example.text(),
                      actions: [...new Set([...values.actions, ...example.actions])],
                    })
                  }
                >
                  <example.icon />
                  {example.label()}
                </Button>
              ))}
            </div>
          ) : null}
        </div>
      </SettingsRow>
      <SettingsRow label={m['dashboard.inbox.tone']()} hint={m['dashboard.inbox.toneHint']()}>
        <div className="grid max-w-2xl gap-3">
          <SearchSelect
            value={values.tone ?? DASHBOARD_FIELD_NONE}
            onChange={(next) =>
              onChange({ tone: dashboardFilterOf(next, valuesOf(DASHBOARD_INBOX_TONES)) ?? null })
            }
            options={[
              { value: DASHBOARD_FIELD_NONE, label: m['dashboard.inbox.toneNone']() },
              ...valuesOf(DASHBOARD_INBOX_TONES).map((tone) => ({
                value: tone,
                label: DASHBOARD_TONE_LABELS[tone](),
              })),
            ]}
            placeholder={m['dashboard.inbox.toneNone']()}
            ariaLabel={m['dashboard.inbox.tone']()}
            disabled={disabled}
            className="max-w-xs"
          />
          {values.tone ? (
            <p className="text-muted-foreground text-sm" data-demo="tone-sample">
              <span className="text-foreground">{m['dashboard.inbox.toneSample']()}</span>{' '}
              {DASHBOARD_TONE_SAMPLES[values.tone]()}
            </p>
          ) : null}
        </div>
      </SettingsRow>
    </SettingsSection>
  )
}
