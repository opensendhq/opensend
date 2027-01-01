import {
  DASHBOARD_BROADCAST_AUDIENCE_LABEL,
  DASHBOARD_BROADCAST_CLICKS_LABEL,
  DASHBOARD_BROADCAST_FROM_PLACEHOLDER,
  DASHBOARD_BROADCAST_NO_TOPIC_LABEL,
  DASHBOARD_BROADCAST_OPENS_LABEL,
  DASHBOARD_BROADCAST_TOPIC_LABEL,
  DASHBOARD_STUDIO_FROM_LABEL,
  DASHBOARD_STUDIO_REPLY_LABEL,
  DASHBOARD_STUDIO_SELECT_CLASS,
  studioReplyPlaceholder,
} from '@/constants/dashboard-studio'
import {
  DASHBOARD_DOMAIN_CLICK_TRACKING,
  DASHBOARD_DOMAIN_CLICK_TRACKING_HINT,
  DASHBOARD_DOMAIN_OPEN_TRACKING,
  DASHBOARD_DOMAIN_OPEN_TRACKING_HINT,
  dashboardTrackingOff,
} from '@/constants/dashboard-domain-copy'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@repo/ui/components/select'
import type { DashboardBroadcastFieldsProps } from '@/types/interfaces/dashboard-studio'
import { DASHBOARD_BROADCAST_TOPICS_LIMIT } from '@/constants/dashboard-list-windows'
import { DashboardStudioField } from '@/components/dashboard/dashboard-studio-field'
import { DashboardStudioRow } from '@/components/dashboard/dashboard-studio-row'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { useDashboardWorkspace } from '@/hooks/use-dashboard-workspace'
import { useDashboardUntracked } from '@/hooks/use-dashboard-untracked'
import { DASHBOARD_TEXT_MAX } from '@repo/api/constants/dashboard'
import { DASHBOARD_FIELD_NONE } from '@/constants/dashboard-lists'
import { studioReplyInvalid } from '@/lib/dashboard-studio'
import { Switch } from '@repo/ui/components/switch'
import { useQuery } from '@tanstack/react-query'
import { useId } from 'react'

export function DashboardBroadcastFields({
  draft,
  audiences,
  onChange,
}: DashboardBroadcastFieldsProps) {
  const api = useDashboard()
  const workspace = useDashboardWorkspace()
  const audienceId = useId()
  const topicId = useId()
  const opensId = useId()
  const clicksId = useId()
  const untracked = useDashboardUntracked()
  const topics = useQuery(api.topics.list.queryOptions({ limit: DASHBOARD_BROADCAST_TOPICS_LIMIT }))
  const known = topics.data?.data ?? []

  return (
    <>
      <DashboardStudioRow label={DASHBOARD_BROADCAST_AUDIENCE_LABEL()} htmlFor={audienceId}>
        <Select
          value={draft.audienceId}
          onValueChange={(audience) => onChange({ audienceId: audience })}
        >
          <SelectTrigger id={audienceId} className={DASHBOARD_STUDIO_SELECT_CLASS}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {audiences.map((option) => (
              <SelectItem key={option.value} value={option.value} description={option.description}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </DashboardStudioRow>
      {known.length > 0 ? (
        <DashboardStudioRow label={DASHBOARD_BROADCAST_TOPIC_LABEL()} htmlFor={topicId}>
          <Select
            value={draft.topicId || DASHBOARD_FIELD_NONE}
            onValueChange={(topic) =>
              onChange({ topicId: topic === DASHBOARD_FIELD_NONE ? '' : topic })
            }
          >
            <SelectTrigger id={topicId} className={DASHBOARD_STUDIO_SELECT_CLASS}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={DASHBOARD_FIELD_NONE}>
                {DASHBOARD_BROADCAST_NO_TOPIC_LABEL()}
              </SelectItem>
              {known.map((topic) => (
                <SelectItem key={topic.id} value={topic.id} description={topic.description}>
                  {topic.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </DashboardStudioRow>
      ) : null}
      <DashboardStudioField
        label={DASHBOARD_STUDIO_FROM_LABEL()}
        value={draft.from}
        placeholder={DASHBOARD_BROADCAST_FROM_PLACEHOLDER()}
        maxLength={DASHBOARD_TEXT_MAX}
        onValueChange={(from) => onChange({ from })}
      />
      <DashboardStudioField
        label={DASHBOARD_STUDIO_REPLY_LABEL()}
        value={draft.replyTo}
        placeholder={studioReplyPlaceholder(workspace.data?.replyTo)}
        maxLength={DASHBOARD_TEXT_MAX}
        invalid={studioReplyInvalid(draft.replyTo)}
        onValueChange={(replyTo) => onChange({ replyTo })}
      />
      <DashboardStudioRow label={DASHBOARD_BROADCAST_OPENS_LABEL()} htmlFor={opensId}>
        <span className="flex min-h-8 items-center gap-3">
          <Switch
            id={opensId}
            data-demo="broadcast-open-tracking"
            aria-label={DASHBOARD_DOMAIN_OPEN_TRACKING()}
            checked={draft.openTracking}
            disabled={untracked !== null}
            onCheckedChange={(openTracking) => onChange({ openTracking })}
          />
          <span className="text-muted-foreground text-xs leading-4">
            {untracked === null
              ? DASHBOARD_DOMAIN_OPEN_TRACKING_HINT()
              : dashboardTrackingOff(untracked)}
          </span>
        </span>
      </DashboardStudioRow>
      <DashboardStudioRow label={DASHBOARD_BROADCAST_CLICKS_LABEL()} htmlFor={clicksId}>
        <span className="flex min-h-8 items-center gap-3">
          <Switch
            id={clicksId}
            data-demo="broadcast-click-tracking"
            aria-label={DASHBOARD_DOMAIN_CLICK_TRACKING()}
            checked={draft.clickTracking}
            disabled={untracked !== null}
            onCheckedChange={(clickTracking) => onChange({ clickTracking })}
          />
          {untracked === null ? (
            <span className="text-muted-foreground text-xs leading-4">
              {DASHBOARD_DOMAIN_CLICK_TRACKING_HINT()}
            </span>
          ) : null}
        </span>
      </DashboardStudioRow>
    </>
  )
}
