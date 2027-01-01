import type { DashboardInboxAgentValues } from '@/types/interfaces/dashboard-inboxes'
import { DashboardInboxAgentActions } from '@/components/dashboard/dashboard-inbox-agent-actions'
import { DashboardInboxAgentText } from '@/components/dashboard/dashboard-inbox-agent-text'
import { DashboardInboxShell } from '@/components/dashboard/dashboard-inbox-shell'
import { agentRuns, agentSame, agentValuesOf } from '@/lib/dashboard-inbox-agent'
import { DASHBOARD_INBOX_AGENT_BLANK } from '@/constants/dashboard-inbox-copy'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { dashboardPlanAiPerDay } from '@repo/api/constants/dashboard-plans'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useDashboardWorkspace } from '@/hooks/use-dashboard-workspace'
import { useDashboardWriting } from '@/hooks/use-dashboard-writing'
import { DASHBOARD_INBOX_TABS } from '@/constants/dashboard-tabs'
import { useDashboardInbox } from '@/hooks/use-dashboard-inbox'
import { dashboardFailed } from '@/lib/dashboard-toasts'
import { dashboardMoment } from '@/lib/dashboard-format'
import { m } from '@repo/messages/paraglide/messages'
import { STATUS_TONES } from '@repo/ui/constants/ui'
import { Button } from '@repo/ui/components/button'
import { Notice } from '@repo/ui/components/notice'
import { Warning } from '@phosphor-icons/react'
import { toast } from '@repo/ui/lib/toast'
import { useState } from 'react'

export function DashboardInboxAgent() {
  const api = useDashboard()
  const queryClient = useQueryClient()
  const { id, inbox } = useDashboardInbox()
  const { data: workspace } = useDashboardWorkspace()
  const connected = useDashboardWriting()
  const [draft, setDraft] = useState<DashboardInboxAgentValues | null>(null)
  const saved = inbox.data ? agentValuesOf(inbox.data.agent) : DASHBOARD_INBOX_AGENT_BLANK
  const values = draft ?? saved
  const change = (next: Partial<DashboardInboxAgentValues>) => setDraft({ ...values, ...next })

  const save = useMutation(
    api.inboxes.update.mutationOptions({
      onSuccess: (next) => {
        queryClient.setQueryData(api.inboxes.get.queryKey({ id }), next)
        setDraft(null)
        toast.success(m['dashboard.inbox.agentSaved'](), {
          description: agentRuns(agentValuesOf(next.agent))
            ? m['dashboard.inbox.agentOnLine']()
            : m['dashboard.inbox.agentOffLine'](),
        })
      },
      onError: dashboardFailed(m['dashboard.inbox.agentNotSaved']()),
    }),
  )
  const pausedUntil = inbox.data?.agent.pausedUntil
  const ready = inbox.data !== undefined && !agentSame(values, saved) && !save.isPending

  return (
    <DashboardInboxShell
      tab={DASHBOARD_INBOX_TABS.AGENT}
      contentLabel={m['dashboard.inbox.tabs.agent']()}
    >
      {connected === false ? (
        <Notice tone={STATUS_TONES.WARN} icon={Warning} className="mb-6">
          {m['errors.dashboard.writingOff']()}
        </Notice>
      ) : null}
      {pausedUntil ? (
        <Notice tone={STATUS_TONES.WARN} icon={Warning} className="mb-6">
          {m['dashboard.inbox.agentPaused']({ when: dashboardMoment(pausedUntil) })}
        </Notice>
      ) : null}
      <form
        onSubmit={(event) => {
          event.preventDefault()
          if (!ready) return
          save.mutate({
            id,
            agent: {
              instructions: values.instructions.trim() || null,
              tone: values.tone,
              actions: values.actions,
            },
          })
        }}
      >
        <DashboardInboxAgentText
          values={values}
          running={inbox.data ? agentRuns(saved) : null}
          perDay={workspace ? dashboardPlanAiPerDay(workspace.plan.id) : null}
          disabled={!inbox.data}
          onChange={change}
        />
        <DashboardInboxAgentActions values={values} disabled={!inbox.data} onChange={change} />
        <div className="flex flex-wrap items-center gap-2">
          <Button type="submit" disabled={!ready} data-demo="save-agent">
            {m['dashboard.inbox.saveAgent']()}
          </Button>
          {draft && !agentSame(values, saved) ? (
            <Button type="button" variant="ghost" onClick={() => setDraft(null)}>
              {m['common.actions.cancel']()}
            </Button>
          ) : null}
        </div>
      </form>
    </DashboardInboxShell>
  )
}
